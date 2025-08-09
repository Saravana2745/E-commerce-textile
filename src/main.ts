import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { HttpClientModule } from '@angular/common/http';
import { NgModel } from '@angular/forms';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app/app.routes';
import { AdminAuthGuard } from './app/admin-auth.guard';
import { RouterModule } from '@angular/router';


bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
  
@NgModule({
  imports: [BrowserModule, AppRoutingModule, RouterModule,
    // ...other imports
    HttpClientModule
  ],
  providers: [AdminAuthGuard],
  // ...other config
})
export class AppModule { }