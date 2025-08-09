import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import jsPDF from 'jspdf';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-order-history',
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.css'],
  imports: [FormsModule, CommonModule]
})
export class OrderHistoryComponent implements OnInit {
  orders: any[] = [];

  constructor(private http: HttpClient) {}

 ngOnInit() {
  const userId = localStorage.getItem('userId');
  this.http.get<any[]>(`/api/orders/${userId}`).subscribe(data => {
    this.orders = data || [];
  });
}

 downloadBill(order: any) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Order Bill', 10, 10);
  doc.setFontSize(12);
  doc.text(`Order ID: ${order._id || order.id}`, 10, 20);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 10, 28);
  doc.text(`Name: ${order.userDetails?.name || ''}`, 10, 36);
  doc.text(`Address: ${order.userDetails?.address || ''}`, 10, 44);
  doc.text(`Phone: ${order.userDetails?.phone || ''}`, 10, 52);
  doc.text(`Payment: ${order.paymentMethod}`, 10, 60);
  doc.text('Items:', 10, 70);

  let y = 78;
  doc.setFont('helvetica', 'bold');
  doc.text('No.', 12, y);
  doc.text('Product', 22, y);
  doc.text('Size', 82, y);
  doc.text('Colour', 102, y);
  doc.text('Qty', 132, y);
  doc.text('Price', 152, y);
  doc.setFont('helvetica', 'normal');
  y += 8;

  order.items.forEach((item: any, idx: number) => {
    doc.text(
      `${idx + 1}`, 12, y
    );
    doc.text(
      `${item.product?.name || item.productName || 'Unnamed Product'}`, 22, y
    );
    doc.text(
      `${item.size || 'N/A'}`, 82, y
    );
    doc.text(
      `${item.colour || 'N/A'}`, 102, y
    );
    doc.text(
      `x${item.quantity}`, 132, y
    );
    doc.text(
      `₹${item.finalPrice}`, 152, y
    );
    y += 8;
  });

  doc.text(`Total: ₹${order.total}`, 10, y + 6);
  doc.save('order-bill.pdf');
}
getColourHex(colourName: string, product: any): string {
  if (!product || !product.colours) return '#fff';
  const colourObj = product.colours.find((c: any) => c.name === colourName);
  return colourObj ? colourObj.hex : '#fff';
}
}
