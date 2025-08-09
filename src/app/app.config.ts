import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { SignupComponent } from './signup/signup.component';
import { AboutComponent } from './about/about.component';
import { AdminComponent } from './admin/admin.component';
import { PureSilkComponent } from './saree/pure-silk/pure-silk.component';
import { CottonComponent } from './saree/cotton/cotton.component';
import { CelibirityComponent } from './saree/celibirity/celibirity.component';
import { DesignerComponent } from './saree/designer/designer.component';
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
import { AdminOrdersComponent } from './admin-orders/admin-orders.component';
import { CartComponent } from './cart/cart.component';
import { ContactComponent } from './contact/contact.component';
import { OrderHistoryComponent } from './order-history/order-history.component';
import { OrderComponent } from './order/order.component';
import { OrderSuccessComponent } from './order-success/order-success.component';
import { OrderCancelComponent } from './order-cancel/order-cancel.component';
export const appConfig: ApplicationConfig = {
  providers: [
    importProvidersFrom(HttpClientModule),
    provideRouter([
      { path: 'login', component: LoginComponent },
      { path: 'signup', component: SignupComponent },
      {path: 'order-history', component: OrderHistoryComponent },
      // { path: 'orders', component: OrderHistoryComponent }
      // { path: 'cart', component: CartComponent },
      { path: '', component: HomeComponent },
      { path: 'about', component: AboutComponent },
      {path: 'sarees/silk', component:PureSilkComponent },
      {path: 'sarees/cotton', component:CottonComponent },
      { path: 'sarees/celibirity', component: CelibirityComponent },
      { path: 'sarees/designer', component: DesignerComponent },
      { path: 'womens/tops', component: TopsComponent },
      { path: 'womens/bottoms', component: BottomsComponent },
      { path: 'womens/indian', component: IndianComponent },
      { path: 'womens/unstitched', component: UnstitchedComponent },
      { path : 'kids/boys', component: BoysComponent },
      { path : 'kids/girls', component: GirlsComponent },
      { path :'mens/casuals', component: CasualsComponent },
      { path :'mens/formals', component: FormalsComponent },
      { path :'mens/jeans', component: JeansComponent },
      { path :'mens/silkc', component: SilkComponent },
      { path: 'product/:id', component: ProductdetailsComponent },
      // { path: '**', redirectTo: '' } // Optional: wildcard route for 404
      { path: 'admin', component: AdminComponent, canActivate: [AdminAuthGuard] }, // Admin-only routes
      { path: 'admin/orders', component: AdminOrdersComponent, canActivate: [AdminAuthGuard] }, // Admin-only routes
      { path: 'cart', component: CartComponent },
      { path: 'contact', component: ContactComponent },
      { path: 'order-success', component: OrderSuccessComponent },
      { path: 'order', component: OrderComponent },
      { path: 'order-cancel', component: OrderCancelComponent },
      { path: 'product/:id', component: ProductdetailsComponent },

    ])
  ]
};