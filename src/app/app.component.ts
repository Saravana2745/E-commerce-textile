import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { FooterComponent } from './footer/footer.component';
import { HttpClient } from '@angular/common/http';
import { CartService } from './cart.service';
import { NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterModule, FormsModule, CommonModule, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'commerce';
  userName: string | null = null;
  userId: string | null = null;
  showName = false;
  photoRemoved = false;
  avatarSpin = false;
  private dragStartX: number | null = null;
  showNav = false;
  profile: any = {};
  originalProfile: any = {};
  editProfileMode = false;
  profileMessage = '';
  profileError = '';
  profilePhotoUrl: string | null = null;
  selectedPhoto: File | null = null;
  avatarZoomed = false;
   lastScrollTop = 0;
  navHidden = false;
  navopen: boolean = false;
  navShrink: boolean = false;
  public loading: boolean = false;
  navMenuOpen = false;
  currentYear: number = new Date().getFullYear();
  navOpen = false;
  searchQuery: string = '';
  showSuggestions = false;
  FilterSuggestions: any[] = [];
  allProducts: any[] = [];
  dropdownOpen: string | null = null; // Track which dropdown is open
  hasFilterSidebar: boolean = false; // Track if filter sidebar is present
error: any;
http: HttpClient;
cartcount = 0;
cartService: CartService;
cart: any = { items: [] }; // <-- Add this line to declare the cart property
constructor(private auth: AuthService, private router: Router, http: HttpClient, cartService: CartService) {
  this.http = http;
  this.cartService = cartService;
  this.cartService.cartCount$.subscribe(count => {
    this.cartcount = count;
  });
}
  
  ngOnInit() {
  this.userName = localStorage.getItem('username');
  this.userId = localStorage.getItem('userId');
  if (this.userId) {
    this.loadProfile();
    this.loadProfilePhoto();
     this.cartService.getCart(this.userId).subscribe({
      next: (cart) => {
        this.cart = cart || { items: [] };
        this.loading = false;
        // Update localStorage and global cart count
        localStorage.setItem('cart', JSON.stringify(this.cart));
        window.dispatchEvent(new Event('storage')); // triggers updateCartCount in app.component.ts
      },
      error: () => {
        this.cart = { items: [] };
        this.loading = false;
        localStorage.setItem('cart', JSON.stringify(this.cart));
        window.dispatchEvent(new Event('storage'));
      }
    });
  }
  
  
  this.fetchAllProducts();
  window.dispatchEvent(new Event('storage'));
  window.addEventListener('storage', () => this.updateCartCount());
  console.log('username from storage:', this.userName);
  
}
 updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
  // Sum all quantities, not just items.length
  this.cartcount = cart.items
    ? cart.items.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)
    : 0;
  console.log('Cart count updated:', this.cartcount);
}
toggleNav() {
  this.navOpen = !this.navOpen;
}

// Removed duplicate closeDropdowns() implementation

  // Avatar zoom overlay controls
  onAvatarClick(event: Event) {
    event.stopPropagation();
    this.avatarZoomed = true;
  }
  closeAvatarZoom(event: Event) {
    event.stopPropagation();
    this.avatarZoomed = false;
  }

  // Avatar spin on single tap/click
  spinAvatar() {
    if (!this.avatarSpin && !this.avatarZoomed) {
      this.avatarSpin = true;
      setTimeout(() => this.avatarSpin = false, 700); // match CSS animation duration
    }
  }


  // Search
  onSearch(query: string) {
    this.searchQuery = query;
    console.log('Search Query:', this.searchQuery);
  }

  // Auth
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
    
  }
 logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  localStorage.removeItem('userId');
  localStorage.removeItem('adminToken');
  localStorage.removeItem('isAdmin');
  // Clear all profile-related variables
  this.profile = {};
  this.originalProfile = {};
  this.profilePhotoUrl = null;
  this.selectedPhoto = null;
  this.userName = null;
  this.userId = null;
  this.showName = false;
  this.editProfileMode = false;
  this.profileMessage = '';
  this.profileError = '';
  this.avatarZoomed = false;
  this.photoRemoved = false;
  this.cartcount = 0;
  this.router.navigate(['/login']);
  // ...existing logout code...
  // Clear order history if navigating away
  if (window.location.pathname.includes('order-history')) {
    window.location.href = '/'; // or navigate to home
  }

}

  // Profile popup
  onLogoClick() {
    this.userName = localStorage.getItem('username');
    this.userId = localStorage.getItem('userId');
    this.showName = !this.showName;
    
    if (this.showName && this.userId) {
      this.loadProfile();
      this.loadProfilePhoto();
    }
  }
  

  // Profile data
  loadProfile() {
    if (!this.userId) return;
    this.auth.getProfile(this.userId).subscribe({
      next: data => {
        this.profile = { ...data };
        this.originalProfile = { ...data };
        this.userName = data.username;
      },
      error: () => {
        this.profile = {};
        this.userName = null;
      }
    });
  }

  loadProfilePhoto() {
    if (!this.userId) return;
    this.auth.getProfilePhoto(this.userId).subscribe({
      next: (blob: Blob) => {
        const reader = new FileReader();
        reader.onload = e => this.profilePhotoUrl = reader.result as string;
        reader.readAsDataURL(blob);
      },
      error: () => {
        this.profilePhotoUrl = null;
      }
    });
  }

  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedPhoto = file;
      this.photoRemoved = false;
      const reader = new FileReader();
      reader.onload = e => this.profilePhotoUrl = reader.result as string;
      reader.readAsDataURL(file);
    }
  }

  removeProfilePhoto() {
    this.profilePhotoUrl = null;
    this.selectedPhoto = null;
    this.photoRemoved = true;
  }
  scrollToProfileActionsButton() {
    const button = document.querySelector<HTMLButtonElement>('.profile-actions button');
    button?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  enableEditProfile() {
    this.editProfileMode = true;
    this.profileMessage = '';
    this.profileError = '';
  }
  fetchAllProducts() {
  this.http.get<any[]>('/api/products').subscribe((products: any[]) => {
    this.allProducts = products;
  });
}
onSearchInput() {
  const query = this.searchQuery.trim().toLowerCase();
  if (query.length === 0) {
    this.FilterSuggestions = [];
    return;
  }
  this.FilterSuggestions = this.allProducts.filter(p =>
    p.name.toLowerCase().includes(query)
  ).slice(0, 7); // limit suggestions
}

hideSuggestions() {
  setTimeout(() => this.showSuggestions = false, 150); // allow click
}

onSuggestionClick(product: any) {
  this.searchQuery = product.name;
  this.showSuggestions = false;

  // Normalize category and subcategory for comparison
  const category = (product.category || '').toLowerCase();
  const subcategory = (product.subcategory || '').toLowerCase();

  // Sarees subcategories
  if (category === 'sarees') {
    if (subcategory === 'silk') {
      this.router.navigate(['/sarees/silk']);
    } else if (subcategory === 'cotton') {
      this.router.navigate(['/sarees/cotton']);
    } else if (subcategory === 'celebrity') {
      this.router.navigate(['/sarees/celebrity']);
    } else if (subcategory === 'designer') {
      this.router.navigate(['/sarees/designer']);
    } else {
      this.router.navigate(['/sarees']);
    }
    return;
  }

  // Mens subcategories
  if (category === 'mens') {
    if (subcategory === 'casuals') {
      this.router.navigate(['/mens/casuals']);
    } else if (subcategory === 'formals') {
      this.router.navigate(['/mens/formals']);
    } else if (subcategory === 'silkc') {
      this.router.navigate(['/mens/silkc']);
    } else if (subcategory === 'jeans') {
      this.router.navigate(['/mens/jeans']);
    } else {
      this.router.navigate(['/mens']);
    }
    return;
  }

  if (category === 'womens') {
    if (subcategory === 'tops') {
      this.router.navigate(['/womens/tops']);
    } else if (subcategory === 'bottoms') {
      this.router.navigate(['/womens/bottoms']);
    } else if (subcategory === 'indian') {
      this.router.navigate(['/womens/bottoms'])
    }else if (subcategory ==='unstitched'){
      this.router.navigate(['/womens/unstitched']);
    }
  }
    if(category === 'kids'){
      if ( subcategory === 'boys'){
        this.router.navigate(['/kids/boys'])
      } else if (subcategory === 'girls') {
        this.router.navigate(['/kids/girls'])
      }
      
    }
  
}


onSearchClick() {
  if (this.FilterSuggestions.length > 0) {
    this.onSuggestionClick(this.FilterSuggestions[0]);
  }
}
 closeDropdowns() {
  // If you use a dropdown state variable, set it to false here.
  // Or, simply blur the active element to close the dropdown.
  document.activeElement && (document.activeElement as HTMLElement).blur();
}

  saveProfile() {
    if (!this.userId) return;
    const changed =
      this.profile.name !== this.originalProfile.name ||
      this.profile.phone !== this.originalProfile.phone ||
      this.profile.age !== this.originalProfile.age ||
      this.profile.gender !== this.originalProfile.gender ||
      this.profile.address !== this.originalProfile.address ||
      this.selectedPhoto ||
      this.photoRemoved;

    if (!changed) {
      this.profileMessage = '';
      this.profileError = 'No changes done';
      setTimeout(() => {
        this.profileError = '';
      }, 3000);
      return;
    }

    // Remove photo if flagged
    if (this.photoRemoved) {
      this.auth.removeProfilePhoto(this.userId!).subscribe({
        next: () => {
          this.photoRemoved = false;
          this.profilePhotoUrl = null;
          this.updateProfile();
        },
        error: () => {
          this.profileError = 'Failed to remove photo.';
          setTimeout(() => { this.profileError = ''; }, 3000);
        }
      });
      return;
    }

    // Upload photo if selected
    if (this.selectedPhoto) {
      const formData = new FormData();
      formData.append('photo', this.selectedPhoto);
      this.auth.uploadProfilePhoto(this.userId!, formData).subscribe({
        next: () => {
          this.loadProfilePhoto();
          this.selectedPhoto = null;
          this.updateProfile();
        },
        error: () => {
          this.profileError = 'Photo upload failed.';
          setTimeout(() => {
            this.profileError = '';
          }, 3000);
        }
      });
    } else {
      this.updateProfile();
    }
  }
isAdmin(): boolean {
  return localStorage.getItem('isAdmin') === 'true';
}
  private updateProfile() {
    const profileToSend = {
      name: this.profile.name || '',
      phone: this.profile.phone || '',
      age: this.profile.age ?? null,
      gender: this.profile.gender || '',
      address: this.profile.address || ''
    };
    this.auth.updateProfile(this.userId!, profileToSend).subscribe({
      next: data => {
        this.profile = data;
        this.originalProfile = { ...data };
        this.userName = data.username;
        this.editProfileMode = false;
        this.profileMessage = 'Profile updated!';
        this.profileError = '';
        setTimeout(() => {
          this.profileMessage = '';
        }, 3000);
      },
      error: (err) => {
        this.profileError = err.error?.message || 'Profile update failed.';
        this.profileMessage = '';
        setTimeout(() => {
          this.profileError = '';
        }, 3000);
      }
    });
  }
   @HostListener('window:scroll', [])
  onWindowScroll() {
    const st = window.pageYOffset || document.documentElement.scrollTop;
    if (st > this.lastScrollTop && st > 80) {
      this.navHidden = true; // scroll down, hide
    } else {
      this.navHidden = false; // scroll up, show
    }
    this.lastScrollTop = st <= 0 ? 0 : st;
    this.navShrink = window.scrollY > 30;
  }


}
