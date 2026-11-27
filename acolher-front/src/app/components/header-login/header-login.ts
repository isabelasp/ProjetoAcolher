import { Component } from '@angular/core';
import loginTexts from '../../../locale/pt-BR.json';

@Component({
  selector: 'app-header-login',
  standalone: true,
  templateUrl: './header-login.html',
  styleUrl: './header-login.css',
})
export class HeaderLogin {
  protected readonly texts = loginTexts;
}
