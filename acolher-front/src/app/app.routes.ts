import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { CriarConta } from './pages/criar-conta/criar-conta';
import { CadastroCrianca } from './pages/cadastro-crianca/cadastro-crianca';
import { CadastroFamilia } from './pages/cadastro-familia/cadastro-familia';
import { HomeComponent } from './pages/home/home.component';
import { MinhaRotina } from './pages/minha-rotina/minha-rotina';
import { RegistrarMomento } from './pages/registrar-momento/registrar-momento';
import { Comunicacao } from './pages/comunicacao/comunicacao';
import { Perfil } from './pages/perfil/perfil';
import { Historico } from './pages/historico/historico';
export const routes: Routes = [
  { path: '', component: LoginComponent},
  { path: 'criar-conta', component: CriarConta },
  { path: 'family', component: CadastroFamilia },
  { path: 'children', component: CadastroCrianca },
  { path: 'home', component: HomeComponent },
  { path: 'minha-rotina', component: MinhaRotina },
  { path: 'registrar-momento', component: RegistrarMomento },
  { path: 'comunicar', component: Comunicacao },
  { path: 'perfil', component: Perfil },
  { path: 'historico', component: Historico },
];
