import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SignupComponent } from './signup/signup.component';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { AboutComponent } from './about/about.component';
import { AdminComponent } from './admin/admin.component'; // Import AdminComponent if needed
import { PureSilkComponent } from './saree/pure-silk/pure-silk.component';
import { CottonComponent } from './saree/cotton/cotton.component'; // Import CottonComponent if needed
import { CelibirityComponent } from './saree/celibirity/celibirity.component';
import { DesignerComponent} from './saree/designer/designer.component';
import { TopsComponent } from './women/tops/tops.component';
import { BottomsComponent } from './women/bottoms/bottoms.component';
import { IndianComponent } from './women/indian/indian.component';
import { UnstitchedComponent } from './women/unstitched/unstitched.component';
import { BoysComponent } from './kids/boys/boys.component';
import { GirlsComponent } from './kids/girls/girls.component';
import { CasualsComponent } from './mens/casuals/casuals.component';
import { FormalsComponent } from './mens/formals/formals.component';
import { JeansComponent } from './mens/jeans/jeans.component';
import { SilkComponent } from './mens/silk/silk.component';
import { ProductdetailsComponent } from './productdetails/productdetails.component';
import { AdminAuthGuard } from './admin-auth.guard';
import { AdminOrdersComponent } from './admin-orders/admin-orders.component'; // Import AdminOrdersComponent
import { CartComponent } from './cart/cart.component'; // Import CartComponent if needed
import { ContactComponent } from './contact/contact.component'; // Import ContactComponent if needed
import { OrderHistoryComponent } from './order-history/order-history.component';
import { OrderComponent } from './order/order.component'; // Import OrderComponent if needed
import { OrderSuccessComponent } from './order-success/order-success.component'; // Import OrderSuccessComponent
import { OrderCancelComponent } from './order-cancel/order-cancel.component'; // Import OrderCancelComponent

export const routes: Routes = [
  { path: 'signup', component: SignupComponent },
  { path: 'login', component: LoginComponent },
  {path: '', component: HomeComponent }, // Home page
  { path: 'about', component: AboutComponent }, // About page
  { path: 'admin', component: AdminComponent }, // Admin page
  {path:'sarees/silk',component: PureSilkComponent}, // Pure Silk Sarees
  {path:'sarees/cotton',component: CottonComponent}, // Cotton Sarees
  {path:'sarees/celebrity',component: CelibirityComponent}, // Celebrity Sarees
  {path:'sarees/designer',component: DesignerComponent}, // Designer Sarees
  {path: 'womens/tops', component: TopsComponent}, // Women's Tops
  {path: 'womens/bottoms', component: BottomsComponent}, // Women's Bottoms
  {path: 'womens/indian', component: IndianComponent}, // Women's Indian Wear
  {path: 'womens/unstitched', component: UnstitchedComponent}, // Women's Unstitched
  {path: 'kids/boys', component: BoysComponent}, // Boys' Wear
  {path: 'kids/girls', component: GirlsComponent}, // Girls' Wear
  {path:'mens/casuals', component: CasualsComponent}, // Men's Casuals
  {path:'mens/formals', component: FormalsComponent}, // Men's Formals
  {path:'mens/jeans', component: JeansComponent}, // Men's Jeans
  {path:'mens/silkc', component: SilkComponent}, // Men's Silk
  {path: 'product/:id', component: ProductdetailsComponent}, // Product Details Page
  { path: 'admin', canActivate: [AdminAuthGuard], component: AdminComponent }, // Admin page with authentication
  { path: 'admin/orders', canActivate: [AdminAuthGuard], component: AdminOrdersComponent }, // Admin orders page with authentication
  { path: 'cart', component: CartComponent }, // Cart page if needed
  { path: 'contact', component: ContactComponent }, // Contact page if needed
  { path: 'order-history', component: OrderHistoryComponent }, // Order history page
  { path: 'order', component: OrderComponent }, // Order page
  { path: 'order-success', component: OrderSuccessComponent }, // Order success page
  { path: 'order-cancel', component: OrderCancelComponent }, // Order cancel page
  { path: 'product/:id', component: ProductdetailsComponent }, // Product details page
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }