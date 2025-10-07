

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
 group-A-features/unittesting-SatyaMythri
import { ReactiveFormsModule } from '@angular/forms'; 

@NgModule({
	declarations: [],
		imports: [
			BrowserModule,
			BrowserAnimationsModule,
			HttpClientModule,
			AppRoutingModule,
			ReactiveFormsModule,
			AppComponent


@NgModule({
	declarations: [AppComponent],
		imports: [
			BrowserModule,
			BrowserAnimationsModule,
			RouterModule,
			HttpClientModule,
			AppRoutingModule
 main-group-A
		],
	providers: [],
	bootstrap: [AppComponent]
})
export class AppModule {}
