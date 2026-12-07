import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Provider } from '../../providers/entities/provider.entity.js';
import { SiesaConfiguration } from '../entities/siesa-configuration.entity.js';
import { SiesaService } from './siesa.service.js';

describe('Siesa API URL configuration', () => {
  let service: SiesaService;
  let module: TestingModule;
  let storedConfiguration: { id: number; apiUrl: string } | null;
  const configurationRepository = {
    findOneBy: vi.fn(async () => storedConfiguration),
    save: vi.fn(async (configuration: { id: number; apiUrl: string }) => {
      storedConfiguration = configuration;
      return configuration;
    }),
  };

  beforeEach(async () => {
    storedConfiguration = null;
    configurationRepository.findOneBy.mockClear();
    configurationRepository.save.mockClear();

    module = await Test.createTestingModule({
      providers: [
        SiesaService,
        {
          provide: ConfigService,
          useValue: {
            get: () => undefined,
            getOrThrow: (name: string) => (name === 'CONNI_KEY' ? 'test-key' : 'test-token'),
          },
        },
        { provide: getRepositoryToken(Product), useValue: {} },
        { provide: getRepositoryToken(Provider), useValue: {} },
        { provide: getRepositoryToken(SiesaConfiguration), useValue: configurationRepository },
      ],
    }).compile();

    service = module.get(SiesaService);
  });

  afterEach(async () => {
    await module.close();
  });

  it('saves a valid URL in the database and uses it for the next query', async () => {
    const apiUrl = 'https://siesa.example.com/api/consulta';
    await expect(service.updateApiUrl(apiUrl)).resolves.toEqual({ apiUrl });
    expect(configurationRepository.save).toHaveBeenCalledWith({ id: 1, apiUrl });
    await expect(service.getApiUrl()).resolves.toBe(apiUrl);

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { headers: { 'content-type': 'application/json' } }));
    try {
      await service.ejecutarConsulta({ descripcion: 'consulta', numPag: 1, tamPag: 10 });
      const requestedUrl = fetchSpy.mock.calls[0][0];
      expect(requestedUrl).toBeInstanceOf(URL);
      if (!(requestedUrl instanceof URL)) {
        throw new Error('Expected the Siesa request to use a URL.');
      }
      expect(requestedUrl.href).toContain('https://siesa.example.com/api/consulta?');
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it.each(['not-a-url', 'http://siesa.example.com/api', 'https://user:password@siesa.example.com/api'])('rejects unsafe or invalid URL %s without saving it', async (apiUrl) => {
    await expect(service.updateApiUrl(apiUrl)).rejects.toThrow();
    expect(configurationRepository.save).not.toHaveBeenCalled();
  });
});
