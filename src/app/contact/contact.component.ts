import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmailValidator, FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { NgModule,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css'],
  encapsulation: ViewEncapsulation.None, // <-- Add this line!
  imports: [CommonModule, FormsModule, HttpClientModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA] // <-- Add this line!
})
export class ContactComponent implements OnInit{
  constructor(private http: HttpClient) {}
   submitted = false;
  ngOnInit() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onSubmit(form: any) {
   if (localStorage.getItem('adminToken') || localStorage.getItem('isAdmin')) {
      alert('Admin cannot use this form.');
      return;
    }
    if (form.valid) {
      this.http.post('http://localhost:3000/api/contact', form.value)
        .subscribe({
          next: () => {
            alert('Thank you for contacting Pearl God Textiles!');
            form.reset();
          },
          error: () => alert('There was an error. Please try again later.')
        });
        this.submitted = true;
    }
  }
  animateRabbit(action: string) {
  const modelViewer: any = document.getElementById('rabbitModel');
  if (!modelViewer) return;
  // Animation names must match those in your .glb file (e.g., "Wave", "Jump", "Dance")
  switch (action) {
    case 'wave':
      modelViewer.animationName = 'Wave';
      break;
    case 'jump':
      modelViewer.animationName = 'Jump';
      break;
    case 'dance':
      modelViewer.animationName = 'Dance';
      break;
    default:
      modelViewer.animationName = 'Idle';
  }
}
}