import { Injectable } from '@angular/core';

export interface AccountProfile {
  id: string;
  email: string;
}

const storageKey = 'acolher.accounts';

@Injectable({ providedIn: 'root' })
export class AccountService {
  async create(email: string): Promise<AccountProfile> {
    await new Promise((resolve) => setTimeout(resolve, 400));

    const accounts = JSON.parse(localStorage.getItem(storageKey) ?? '[]') as AccountProfile[];
    if (accounts.some((account) => account.email === email)) {
      throw new Error('Já existe uma conta com este e-mail.');
    }

    const account = { id: crypto.randomUUID(), email };
    localStorage.setItem(storageKey, JSON.stringify([...accounts, account]));
    return account;
  }
}
