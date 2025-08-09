import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [CommonModule]
})
export class HomeComponent implements AfterViewInit, OnDestroy {
gotosarees() {
throw new Error('Method not implemented.');
}
  constructor(private router: Router) {}

  private autoSlideInterval: any;
  private isPaused = false;
  public currentIndex = 0;
  private bgClasses = ['bg-sarees', 'bg-mens', 'bg-kids'];
  private autoSlideStopped = false;
  private dotTimeout: any = null;
  public centerIndex = 0;
  public centerImages = [
    { src: 'new.jpg', route: '/mens/casuals' },
    { src: 'new2.jpg', route: '/mens/casuals' },
    { src: 'new3.jpg', route: '/kids/girls' },
    { src: 'new4.jpg', route: '/kids/girls' },
    { src: 'new5.jpg', route: '/sarees/silk' },
    { src: 'new6.jpg', route: '/sarees/silk' }
  ];

  get leftIndex() {
    return (this.centerIndex - 1 + this.centerImages.length) % this.centerImages.length;
  }

  get rightIndex() {
    return (this.centerIndex + 1) % this.centerImages.length;
  }

  navigateToImage(index: number) {
    const route = this.centerImages[index].route;
    if (route) {
      this.router.navigate([route]);
    }
  }

  gotoabout() {
    this.router.navigate(['/about']);
  }
  gotosilk() {
    this.router.navigate(['/sarees/silk']);
  }

  ngOnInit() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.checkScreen();
  }

  // Add a stub for checkScreen to fix the error
  private checkScreen(): void {
    // Implement responsive logic here if needed
  }


  slideCenter(direction: 'left' | 'right') {
    if (direction === 'left') {
      this.centerIndex = (this.centerIndex - 1 + this.centerImages.length) % this.centerImages.length;
    } else {
      this.centerIndex = (this.centerIndex + 1) % this.centerImages.length;
    }
  }

  // New: Dot click with 4s delay before sliding
  onDotClick(idx: number) {
    if (this.dotTimeout) {
      clearTimeout(this.dotTimeout);
    }
    this.dotTimeout = setTimeout(() => {
      this.slideToIndex(idx);
      this.dotTimeout = null;
    }, 4000);
  }

  private slideToIndex(idx: number) {
    if (this.currentIndex === idx) return;
    let diff = idx - this.currentIndex;
    if (diff < 0) diff += this.bgClasses.length;
    if (diff <= this.bgClasses.length / 2) {
      for (let i = 0; i < diff; i++) this.showSlider('next');
    } else {
      for (let i = 0; i < this.bgClasses.length - diff; i++) this.showSlider('prev');
    }
  }

  private showSlider(type: 'next' | 'prev') {
    const carousel = document.querySelector('.carousel') as HTMLElement;
    const listHTML = document.querySelector('.carousel .list');
    const nextButton = document.getElementById('next');
    const prevButton = document.getElementById('prev');
    if (!nextButton || !prevButton || !carousel || !listHTML) return;

    nextButton.style.pointerEvents = 'none';
    prevButton.style.pointerEvents = 'none';

    carousel.classList.remove('next', 'prev');
    const items = listHTML.querySelectorAll('.item');
    if (type === 'next') {
      listHTML.appendChild(items[0]);
      this.currentIndex = (this.currentIndex + 1) % this.bgClasses.length;
      carousel.classList.add('next');
    } else {
      listHTML.prepend(items[items.length - 1]);
      this.currentIndex = (this.currentIndex - 1 + this.bgClasses.length) % this.bgClasses.length;
      carousel.classList.add('prev');
    }
    this.updateCarouselBg(this.currentIndex);

    setTimeout(() => {
      nextButton.style.pointerEvents = 'auto';
      prevButton.style.pointerEvents = 'auto';
    }, 3000);
  }

  private updateCarouselBg(index: number) {
    const carousel = document.querySelector('.carousel') as HTMLElement;
    if (!carousel) return;
    carousel.classList.remove(...this.bgClasses);
    carousel.classList.add(this.bgClasses[index]);
    const slider = document.querySelector('.slider');
    if (slider) {
      slider.classList.remove(...this.bgClasses);
      slider.classList.add(this.bgClasses[index]);
    }
  }

  ngAfterViewInit(): void {
    const nextButton = document.getElementById('next');
    const prevButton = document.getElementById('prev');
    const carousel = document.querySelector('.carousel') as HTMLElement;
    const listHTML = document.querySelector('.carousel .list');
    const seeMoreButtons = document.querySelectorAll('.seeMore');
    const items = document.querySelectorAll('.carousel .list .item');
    const closeButtons = document.querySelectorAll('.close-btn');
    const dots = document.querySelectorAll('.carousel-dots .dot');

    // Initial background
    this.updateCarouselBg(this.currentIndex);

    // Manual slide
    if (nextButton && prevButton) {
      nextButton.onclick = () => this.showSlider('next');
      prevButton.onclick = () => this.showSlider('prev');
    }

    // Dots navigation with delay
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => this.onDotClick(idx));
    });


    // Auto slide
    const startAutoSlide = () => {
      if (this.autoSlideStopped) return;
      this.autoSlideInterval = setInterval(() => {
        if (!this.isPaused) {
          this.showSlider('next');
        }
      }, 3500);
    };

    // Pause on hover any image
    items.forEach((item) => {
      const img = item.querySelector('img');
      if (img) {
        img.addEventListener('mouseenter', () => {
          this.isPaused = true;
        });
        img.addEventListener('mouseleave', () => {
          this.isPaused = false;
        });
      }
    });

    // See more (detail view)
    seeMoreButtons.forEach((button) => {
      button.addEventListener('click', () => {
        if (carousel) {
          carousel.classList.remove('next', 'prev');
          carousel.classList.add('showDetail');
        }
        // Stop auto slide if SHOP MENS WEAR or SHOP SAREES or KIDS is clicked
        const text = (button as HTMLElement).textContent?.toLowerCase() || '';
        if (
          text.includes('mens wear') ||
          text.includes('sarees') ||
          text.includes('kids wear')
        ) {
          this.isPaused = true;
          this.autoSlideStopped = true;
          if (this.autoSlideInterval) {
            clearInterval(this.autoSlideInterval);
          }
        }
      });
    });

    // Close (cross) buttons to exit detail view
    closeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (carousel) {
          carousel.classList.remove('showDetail');
        }
      });
    });

    startAutoSlide();
  }
  gotocasuals() {
    this.router.navigate(['/mens/casuals']);
  }
  gotokids() {
    this.router.navigate(['/kids/boys']);
  }

  ngOnDestroy(): void {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
    }
    if (this.dotTimeout) {
      clearTimeout(this.dotTimeout);
    }
  }
}