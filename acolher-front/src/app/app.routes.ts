import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { CriarConta } from './pages/criar-conta/criar-conta';
import { CadastroCrianca } from './pages/cadastro-crianca/cadastro-crianca';
import { CadastroFamilia } from './pages/cadastro-familia/cadastro-familia';
export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'criar-conta', component: CriarConta },
  { path: 'family', component: CadastroFamilia },
  { path: 'children', component: CadastroCrianca },
];
