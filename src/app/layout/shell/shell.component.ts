import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatSidenavModule, MatListModule,
    MatIconModule, MatButtonModule, MatMenuModule,
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="sidenav-header">
          <mat-icon class="logo-icon">inventory_2</mat-icon>
          <div>
            <div class="app-name">SmartInventory</div>
            <div class="app-sub">Admin Panel</div>
          </div>
        </div>

        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/products" routerLinkActive="active-link">
            <mat-icon matListItemIcon>inventory</mat-icon>
            <span matListItemTitle>Produtos</span>
          </a>
          <a mat-list-item routerLink="/movements" routerLinkActive="active-link">
            <mat-icon matListItemIcon>swap_horiz</mat-icon>
            <span matListItemTitle>Movimentações</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="top-toolbar">
          <span class="toolbar-spacer"></span>
          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>
          <mat-menu #userMenu="matMenu">
            <div class="user-menu-header">
              <strong>{{ auth.user()?.name }}</strong>
              <small>{{ auth.user()?.email }}</small>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="auth.logout()">
              <mat-icon>logout</mat-icon>
              Sair
            </button>
          </mat-menu>
        </mat-toolbar>

        <div class="content-area">
          <router-outlet />
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container { height: 100vh; }

    .sidenav {
      width: 240px;
      background: #1a1a2e;
      color: white;
      border-right: none;
    }

    .sidenav-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }

    .logo-icon { color: #6366f1; font-size: 32px; width: 32px; height: 32px; }
    .app-name { font-weight: 700; font-size: 16px; }
    .app-sub { font-size: 11px; color: rgba(255,255,255,0.5); }

    mat-nav-list { padding-top: 8px; }

    mat-nav-list a {
      color: rgba(255,255,255,0.7);
      border-radius: 8px;
      margin: 2px 8px;
    }

    mat-nav-list a:hover { background: rgba(255,255,255,0.08); color: white; }
    mat-nav-list a.active-link { background: #6366f1; color: white; }

    .top-toolbar {
      background: white;
      border-bottom: 1px solid #f0f0f0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .toolbar-spacer { flex: 1; }

    .content-area { overflow-y: auto; height: calc(100vh - 64px); }

    .user-menu-header {
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      small { color: #888; font-size: 12px; }
    }
  `],
})
export class ShellComponent {
  auth = inject(AuthService);
}
