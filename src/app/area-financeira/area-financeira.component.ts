import { Component, computed, signal } from '@angular/core';
import { SaldoComponent } from './saldo/saldo.component';
import { TransacoesComponent } from './transacoes/transacoes.component';
import { ContasComponent } from './contas/contas.component';
import { Conta } from './compartilhados/conta.model';
import { Transacao, TipoTransacao } from './compartilhados/transacao.model';

@Component({
  selector: 'app-area-financeira',
  imports: [SaldoComponent, TransacoesComponent, ContasComponent],
  templateUrl: './area-financeira.component.html',
  styleUrl: './area-financeira.component.css',
})
export class AreaFinanceiraComponent {
  saldoTotal = computed(() => {
    return this.contas().reduce((acc, conta) => {
      return acc + conta.saldo;
    }, 0);
  });

  transacoes = signal<Transacao[]>([
    {
      id: '4',
      nome: 'Almoço',
      tipo: TipoTransacao.SAQUE,
      valor: 40,
      data: new Date('2026-01-11T00:00'),
      conta: 'Bytebank',
    },
    {
      id: '3',
      nome: '',
      tipo: TipoTransacao.DEPOSITO,
      valor: 400,
      data: new Date('2026-01-08T00:00'),
      conta: 'Bytebank',
    },
    {
      id: '2',
      nome: 'Freela (2ª parte)',
      tipo: TipoTransacao.DEPOSITO,
      valor: 200,
      data: new Date('2026-01-06T00:00'),
      conta: 'Anybank',
    },
    {
      id: '1',
      nome: 'Freela (1ª parte)',
      tipo: TipoTransacao.DEPOSITO,
      valor: 100,
      data: new Date('2026-01-02T00:00'),
      conta: 'Anybank',
    },
  ]);

  contasComSaldoInicial = signal<Conta[]>([
    {
      nome: 'Anybank',
      saldo: 1000,
    },
    {
      nome: 'Bytebank',
      saldo: 0,
    },
  ]);

  contas = computed(() => {
    return this.contasComSaldoInicial().map((conta) => {
      const saldoAtualizado = this.calculaSaldoAtualizado(conta);

      return { ...conta, saldo: saldoAtualizado };
    });
  });

  calculaSaldoAtualizado(contaInicial: Conta) {
    const transacoesDaConta = this.transacoes().filter((transacao) => {
      return transacao.conta === contaInicial.nome;
    });
    const novoSaldo = transacoesDaConta.reduce((acc, transacao) => {
      switch (transacao.tipo) {
        case TipoTransacao.DEPOSITO:
          return acc + transacao.valor;
        case TipoTransacao.SAQUE:
          return acc - transacao.valor;
        default:
          transacao.tipo satisfies never;
          throw new Error('Tipo de transação desconhecido');
      }
    }, contaInicial.saldo);
    return novoSaldo;
  }

  processarTransacao(transacao: Transacao) {
    this.transacoes.update((transacoes) => [transacao, ...transacoes]);
  }

  adicionarConta(conta: Conta) {
    this.contasComSaldoInicial.update((contas) => [...contas, conta]);
  }
}
