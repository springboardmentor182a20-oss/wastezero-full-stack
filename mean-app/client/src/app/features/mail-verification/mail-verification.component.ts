import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-mail-verification',
  templateUrl: './mail-verification.component.html',
  styleUrls: ['./mail-verification.component.scss']
})
export class MailVerificationComponent implements OnInit {
  verificationStatus: 'pending' | 'success' | 'error' | 'already-verified' = 'pending';
  message: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    // Get verification status and message from query parameters
    this.route.queryParams.subscribe(params => {
      const status = params['status'];
      const message = params['message'];
      
      if (status && message) {
        this.verificationStatus = status;
        this.message = message;
      } else {
        // Default case - maybe they navigated directly to the page
        this.verificationStatus = 'error';
        this.message = 'No verification data found. Please check your email verification link.';
      }
    });
  }
}
