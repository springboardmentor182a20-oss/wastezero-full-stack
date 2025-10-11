import { Component, OnInit, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';

declare const io: any;

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit {
  messages: any[] = [];
  newMessage = '';
  socket: any;

  constructor(private http: HttpClient, private ngZone: NgZone) {}

  ngOnInit() {
    // load initial messages via REST
    this.http.get<any[]>('http://localhost:3000/messages').subscribe(data => {
      this.messages = data;
    });

    // connect socket.io (the script is loaded from CDN in index.html)
    this.socket = io('http://localhost:3000');

    // receive all messages on connect
    this.socket.on('all-messages', (msgs:any[]) => {
      this.ngZone.run(() => { this.messages = msgs; });
    });

    // receive new messages in realtime
    this.socket.on('new-message', (msg:any) => {
      this.ngZone.run(() => { this.messages.push(msg); });
    });
  }

  sendMessage() {
    if (this.newMessage.trim()) {
      const message = { user: 'Brightlin', text: this.newMessage };
      // emit via socket for realtime
      this.socket.emit('send-message', message);
      this.newMessage = '';
    }
  }
}
