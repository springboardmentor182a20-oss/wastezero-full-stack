import { Component, OnInit } from '@angular/core';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-storage-info',
  templateUrl: './storage-info.component.html',
  styleUrls: ['./storage-info.component.scss']
})
export class StorageInfoComponent implements OnInit {
  storageMode: { mode: string; description: string };

  constructor(private storageService: StorageService) {
    this.storageMode = this.storageService.getStorageMode();
  }

  ngOnInit(): void {}

  toggleStorageMode(): void {
    if (confirm('This will reload the page. Continue?')) {
      this.storageService.switchStorageMode();
      window.location.reload();
    }
  }
}
