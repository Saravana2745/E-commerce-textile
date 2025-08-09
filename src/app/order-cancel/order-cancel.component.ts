import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-order-cancel',
  imports: [],
  templateUrl: './order-cancel.component.html',
  styleUrl: './order-cancel.component.css'
})
export class OrderCancelComponent implements OnInit {
  constructor(private router: Router) { }

  ngOnInit(): void {
    // Perform any necessary actions to cancel the order
    // ...

    // After canceling the order, navigate to the order page
    this.router.navigate(['/order']);
  }
}