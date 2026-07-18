import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    <div class="pagination-wrapper" *ngIf="totalItems > pageSize">
      <div class="pagination-info">
        Mostrando {{ startItem }}-{{ endItem }} de {{ totalItems }} registros
      </div>
      <div class="pagination-controls">
        <button class="pagination-btn" [disabled]="currentPage === 1" (click)="goToPage(1)">
          <i class="bi bi-chevron-double-left"></i>
        </button>
        <button class="pagination-btn" [disabled]="currentPage === 1" (click)="goToPage(currentPage - 1)">
          <i class="bi bi-chevron-left"></i>
        </button>
        <button *ngFor="let p of visiblePages" class="pagination-btn" [class.active]="p === currentPage" (click)="goToPage(p)">
          {{ p }}
        </button>
        <button class="pagination-btn" [disabled]="currentPage === totalPages" (click)="goToPage(currentPage + 1)">
          <i class="bi bi-chevron-right"></i>
        </button>
        <button class="pagination-btn" [disabled]="currentPage === totalPages" (click)="goToPage(totalPages)">
          <i class="bi bi-chevron-double-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .pagination-wrapper {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 20px;
      border-top: 1px solid var(--border);
      background: #fafbfc;
      border-radius: 0 0 var(--radius-lg) var(--radius-lg);
    }
    .pagination-info {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }
    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .pagination-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 32px;
      height: 32px;
      padding: 0 8px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: white;
      color: var(--text-primary);
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
    }
    .pagination-btn:hover:not(:disabled):not(.active) {
      background: #f5f5f5;
      border-color: #bbb;
    }
    .pagination-btn.active {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }
    .pagination-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  `]
})
export class PaginationComponent implements OnChanges {
  @Input() totalItems = 0;
  @Input() pageSize = 10;
  @Input() currentPage = 1;
  @Output() pageChange = new EventEmitter<number>();

  totalPages = 1;
  startItem = 0;
  endItem = 0;
  visiblePages: number[] = [];

  ngOnChanges() {
    this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
    this.startItem = this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
    this.endItem = Math.min(this.currentPage * this.pageSize, this.totalItems);
    this.calculateVisiblePages();
  }

  calculateVisiblePages() {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    this.visiblePages = pages;
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.pageChange.emit(page);
      this.calculateVisiblePages();
    }
  }
}
