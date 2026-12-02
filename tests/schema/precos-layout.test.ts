// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import type { LoadedEntity } from '../../lib/content';
import { caminhosEsperados, produtosDoCatalogo, slug } from '../../lib/content/precos-layout';

const entidade = (id: string, tipo: string, data: Record<string, unknown>) =>
  ({ id, tipo, data: { nome: id, ...data }, body: '', file: '', relPath: '', locale: 'pt-BR', fallback: false, stale: false }) as LoadedEntity;

const entidades = [
  entidade('nuvem', 'categoria', { nome: 'Nuvem e PaaS', grupo: 'Nuvem e PaaS' }),
  entidade('modelos', 'categoria', { nome: 'Modelo fundacional', grupo: 'IA aplicada' }),
  entidade('lambda', 'ferramenta', { categorias: ['[[nuvem|Nuvem]]'], empresa: '[[aws|AWS]]' }),
  entidade('s3', 'ferramenta', { categorias: ['[[nuvem|Nuvem]]'], empresa: '[[aws|AWS]]' }),
  entidade('solo', 'ferramenta', { categorias: ['[[nuvem|Nuvem]]'], empresa: '[[outra|Outra]]' }),
  entidade('sem-dados', 'ferramenta', {}),
];
const linhas = [{ id: 'api', categorias: ['Modelo fundacional'], empresa: 'Acme Inc' }];

describe('layout dos arquivos de preço', () => {
  it('slug tira acento e símbolos', () => {
    expect(slug('Zhipu AI (Z.ai)')).toBe('zhipu-ai-z-ai');
    expect(slug('Ação e Mídia')).toBe('acao-e-midia');
  });

  it('o segmento vem do grupo da categoria principal', () => {
    const c = produtosDoCatalogo(entidades, linhas);
    expect(c.get('lambda')).toEqual({ id: 'lambda', segmento: 'nuvem-e-paas', empresa: 'aws' });
    expect(c.get('api')).toEqual({ id: 'api', segmento: 'ia-aplicada', empresa: 'acme-inc' });
    expect(c.get('sem-dados')).toEqual({ id: 'sem-dados', segmento: 'outros', empresa: 'sem-dados' });
  });

  it('só cria a pasta da empresa com dois ou mais produtos no segmento', () => {
    const c = produtosDoCatalogo(entidades, linhas);
    const esperado = caminhosEsperados(c, ['lambda', 's3', 'solo', 'api']);
    expect(esperado.get('lambda')).toBe('nuvem-e-paas/aws/lambda.json');
    expect(esperado.get('s3')).toBe('nuvem-e-paas/aws/s3.json');
    expect(esperado.get('solo')).toBe('nuvem-e-paas/solo.json');
    expect(esperado.get('api')).toBe('ia-aplicada/api.json');
  });

  it('a pasta some quando sobra um produto só', () => {
    const c = produtosDoCatalogo(entidades, linhas);
    expect(caminhosEsperados(c, ['lambda']).get('lambda')).toBe('nuvem-e-paas/lambda.json');
  });
});
