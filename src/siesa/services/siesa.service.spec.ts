import { BadGatewayException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { SiesaService } from './siesa.service.js';

describe('SiesaService', () => {
  let service: SiesaService;
  let module: TestingModule;
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    const configValues: Record<string, string> = {
      CONNI_KEY: 'test-key',
      CONNI_TOKEN: 'test-token',
    };

    module = await Test.createTestingModule({
      providers: [
        SiesaService,
        {
          provide: ConfigService,
          useValue: {
            get: (name: string) => configValues[name],
            getOrThrow: (name: string) => {
              const value = configValues[name];
              if (!value) {
                throw new Error(`Missing config ${name}`);
              }
              return value;
            },
          },
        },
      ],
    }).compile();

    service = module.get(SiesaService);
    fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ records: [] }), {
        headers: { 'content-type': 'application/json' },
      }),
    );
  });

  afterEach(async () => {
    fetchSpy.mockRestore();
    await module.close();
  });

  it('sends the configured query, pagination, extra filters, and credentials', async () => {
    const result = await service.consultarEntradasDirectas({
      numPag: '2',
      tamPag: '50',
      estado: 'pendiente de recibir',
    });

    const [requestUrl, requestInit] = fetchSpy.mock.calls[0];
    const url = new URL(String(requestUrl));
    const headers = new Headers(requestInit?.headers);

    expect(url.origin + url.pathname).toBe('https://serviciosqa.siesacloud.com/api/siesa/v3/ejecutarconsultaestandar');
    expect(url.searchParams.get('idCompania')).toBe('8193');
    expect(url.searchParams.get('descripcion')).toBe('API_v2_Inventarios_Entradas_Directas');
    expect(url.searchParams.get('paginacion')).toBe('numPag=2|tamPag=50');
    expect(url.searchParams.get('estado')).toBe('pendiente de recibir');
    expect(headers.get('connikey')).toBe('test-key');
    expect(headers.get('connitoken')).toBe('test-token');
    expect(result).toEqual({ records: [] });
  });

  it('uses the default pagination values', async () => {
    await service.consultarEntradasDirectas({});

    const url = new URL(String(fetchSpy.mock.calls[0][0]));
    expect(url.searchParams.get('paginacion')).toBe('numPag=1|tamPag=100');
  });

  it('rejects invalid pagination and attempts to override fixed vendor parameters', async () => {
    await expect(service.consultarEntradasDirectas({ tamPag: '101' })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.consultarEntradasDirectas({ idCompania: 'other' })).rejects.toBeInstanceOf(BadRequestException);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('reports upstream HTTP failures without exposing response content', async () => {
    fetchSpy.mockResolvedValue(new Response('private upstream detail', { status: 503 }));

    await expect(service.consultarEntradasDirectas({})).rejects.toBeInstanceOf(BadGatewayException);
  });
});
