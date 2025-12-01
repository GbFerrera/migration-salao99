import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';

class Salao99Migration {
    constructor() {
        this.baseUrl = 'https://api.prd.salao99.com.br/apipro/erp/clientes.buscarLista';
        this.limit = 20;
        this.allClients = [];
        
        // Headers extraídos do cURL
        this.headers = {
            'accept': 'application/json, text/plain, */*',
            'accept-language': 'pt-BR,pt;q=0.5',
            'api-version': '120',
            'autorizacao-usuario': 'fQwK8p8rdaA+AkZpGkFclWHDNGQDgHKrq7yLidKp1kLoofQkUXvTfwK2le9R2h+J+8BpDPzMfkW5lUL39fk=',
            'client-platform': 'browser_android',
            'colaborador': '189726',
            'content-type': 'application/json',
            'contexto-usuario': '1',
            'negocio': '114500',
            'origin': 'https://www.salao99.com.br',
            'priority': 'u=1, i',
            'referer': 'https://www.salao99.com.br/',
            'sec-ch-ua': '"Not;A=Brand";v="99", "Brave";v="139", "Chromium";v="139"',
            'sec-ch-ua-mobile': '?1',
            'sec-ch-ua-platform': '"Android"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-site',
            'sec-gpc': '1',
            'user-agent': 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36',
            'x-correlation-id': 'f823a481-1561-409b-8c9a-a71eef0b2068'
        };

        // Cookies extraídos do cURL
        this.cookies = '_vis_opt_test_cookie=1; _vwo_uuid_v2=D8AE03BA9311B8E7C00DE2D79369B7B29|0f07d70d78031a9df9fb3f5d35847ee8; _vwo_uuid=D8AE03BA9311B8E7C00DE2D79369B7B29; _vwo_ds=3%241760356081%3A66.40213932%3A%3A; intercom-device-id-y7tl7oks=2c17ae4e-2053-4cd1-83cb-7fad721e73ee; accessToken=1760359774@eyJhbGciOiJSUzI1NiIsImtpZCI6Ilg1ZVhrNHh5b2pORnVtMWtsMll0djhkbE5QNC1jNTdkTzZRR1RWQndhTmsiLCJ0eXAiOiJKV1QifQ.eyJhdWQiOiJhODI2YzMzOC00MzczLTQwY2ItOWU5Yi1jMDk1MDMwN2U1MzUiLCJpc3MiOiJodHRwczovL2dib3RpY2FyaW9iMmNzYWxvZXMuYjJjbG9naW4uY29tLzc0YzQ4YzcxLTk4NmItNDgxZi04MmM4LTliNTM1ZjE3NjAxNi92Mi4wLyIsImV4cCI6MTc2MDM1OTc3NCwibmJmIjoxNzYwMzU2MTc0LCJpZHAiOiJMb2NhbEFjY291bnQiLCJvaWQiOiIwMjE3NWYyMS1hMmYyLTQ2NDItYWM2Yy04MDgyNzQwMWU2M2IiLCJzdWIiOiIwMjE3NWYyMS1hMmYyLTQ2NDItYWM2Yy04MDgyNzQwMWU2M2IiLCJuYW1lIjoiZ3VpbWFyYWVzYXJ0aHVyMjlAZ21haWwuY29tIiwiZW1haWxzIjpbImd1aW1hcmFlc2FydGh1cjI5QGdtYWlsLmNvbSJdLCJ0ZnAiOiJCMkNfMV9TQUxPRVNfUFJEIiwiYXpwIjoiYTgyNmMzMzgtNDM3My00MGNiLTllOWItYzA5NTAzMDdlNTM1IiwidmVyIjoiMS4wIiwiaWF0IjoxNzYwMzU2MTc0fQ.oQ28VT9f4u5BuGfYYZ2-gGlviQy6GFOKtfTC48P1VCQoWooNyN-2SprfeOHqxTpMPRNeTms85bGy73DQ2R9g7bbr2mpS4yrG-Nz4x2IaKcWx1iV5KqjTSsUaud4Dq4h56sKYDNRkuQgUi8MmlJQCOc9g_Y3z4SCmDTXAXst1odksu6NNEZK_PAj8T3b0_dV-DZlvKwmG3xo71GU-KFOakMi9H8uh-sYC-cmNao5UlciSzzuT4PQ9O3vKYIYU0rpv_saVNikA8IN6HQzmJI8cFYU4atIR5o4TDrWK9g8EiLwm3G0HefOlO5JRfHW8eFlEYZxCPbwSCZpf0WTXDIz7Nw; profile=pnThMfJLBVF1ZwlUFuhnY5qNcpBh5e6PDWV2QavwW0JtPwKDKV4lIauoWbJ5F58JPCtVGmJGbkc4PuZ3f6Y=; s99_negocio=114500; ak_bmsc=323E168AC8C974751524DB36984AE874~000000000000000000000000000000~YAAQdvYpF8ZbRdCZAQAAe9Vt3R2Ke85kRP12wTKfXRDqdvDy/nClPe8RHIssOOm2BgRrkVdtzykGyW8WVkq7XhvWGyvhD+Kzg/WGXeROLVOlP1jEAkqCdUdFQEnhzCvYs8UvUMXnHNAMC3r3zvMEZETaj/h2YHdNhXh3H37YJyFuRwwoh2XZvHmuAVNAMFopQUEZiMEmOMEofB5yj/cBOB6/q4UbD+0grCHccjvQsSbv90bKQ6+ud0jRK++ki6WffDmBY/1+lH15+8oSDCcYys2IfPa+gE5sjGcv9bua9MFnwZ2MLhR/UG69xHDZj/FyWSvzoxxIY73Ixe8MjoMrOGLFShwFdA5TsGJum95/GFv90RyHzexy3f9YN/EHT2qKN9rzoxw2HLqAG8NkntvFHh+cQXrG1B0JjKTIO5PFDdBrwlOGioX5gfEV2oIRsq1CYQodaav8SuccttM/4HVFqfTM/L6a/mZnRA==; intercom-session-y7tl7oks=QVFlZDhtSCtUcnpFTjlvY1lBc25yUHBIbWhtNk94L0M4TzFna2xjOHhwY3dWWEQ5b1NqSEhSR09HY3pneUpIdzhreFBpTUFTTXEzdFZlM2dqWWRHWlo4WHpaSW80WFZ4eE9WeUNoVVR6b1E9LS12eXBVVnBUY2lORDhLdEZLV0R3RGJRPT0=--385fcbade5b10778c792640909c73ca5d3a0bc5a; bm_sv=0228582A00E1ABDFA04B40CFEF4AD0D6~YAAQdvYpF5pvRdCZAQAAPQZ03R2RxaR9YiGRxx/jhhrcydwQG8+FFZdKoiDntm7lgr9jgqLGplNBHWT4nS34xlxANNTpLcp5UsbB9/GbH8ThxecidPODFc8LICR0bufTKW6r8MjPX8z7NjmLgfh9qpzwegJKJ0BF0WyYa9begTMtaAtotm58BpN0g+nD0ykx6/iPRBN57QejopsTdjHb86pgoc9Np0sSyiONwFLP0Gwz6t0fGCHLU+6GiTPZJmIsHoD+TA==~1; _vwo_sn=0%3A14';
        
        this.headers['cookie'] = this.cookies;
    }

    async fetchClients(offset = 0, nome = '') {
        try {
            const url = `${this.baseUrl}?offset=${offset}&limit=${this.limit}&nome=${nome}`;
            
            console.log(`🔍 Buscando clientes - Offset: ${offset}, Limit: ${this.limit}`);
            
            const response = await axios.get(url, {
                headers: this.headers,
                timeout: 30000 // 30 segundos de timeout
            });

            return response.data;
        } catch (error) {
            console.error(`❌ Erro ao buscar clientes (offset: ${offset}):`, error.message);
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', error.response.data);
            }
            throw error;
        }
    }

    async getAllClients(nome = '') {
        let offset = 0;
        let hasMoreData = true;
        let totalFetched = 0;

        console.log('🚀 Iniciando migração de clientes do Salão99...\n');

        while (hasMoreData) {
            try {
                const data = await this.fetchClients(offset, nome);
                
                // A API retorna um array direto de clientes, não um objeto com propriedade 'lista'
                if (data && Array.isArray(data)) {
                    const clients = data;
                    
                    if (clients.length === 0) {
                        hasMoreData = false;
                        console.log('✅ Não há mais clientes para buscar.');
                        break;
                    }

                    this.allClients.push(...clients);
                    totalFetched += clients.length;
                    
                    console.log(`📦 Lote processado: ${clients.length} clientes`);
                    console.log(`📊 Total acumulado: ${totalFetched} clientes`);
                    
                    // Se retornou menos que o limite, provavelmente é o último lote
                    if (clients.length < this.limit) {
                        hasMoreData = false;
                        console.log('✅ Último lote processado.');
                    } else {
                        offset += this.limit;
                        // Pequena pausa entre requisições para não sobrecarregar a API
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                } else {
                    console.log('⚠️ Resposta da API não é um array válido de clientes');
                    hasMoreData = false;
                }
            } catch (error) {
                console.error(`❌ Erro durante a migração:`, error.message);
                hasMoreData = false;
            }
        }

        console.log(`\n🎉 Migração concluída! Total de clientes coletados: ${this.allClients.length}`);
        return this.allClients;
    }

    async saveToFile(filename = 'clientes_salao99.json') {
        try {
            const filePath = path.resolve(filename);
            const dataToSave = {
                timestamp: new Date().toISOString(),
                total_clientes: this.allClients.length,
                clientes: this.allClients
            };

            await fs.writeFile(filePath, JSON.stringify(dataToSave, null, 2), 'utf8');
            console.log(`💾 Dados salvos em: ${filePath}`);
            console.log(`📁 Arquivo: ${filename}`);
            console.log(`📊 Total de registros: ${this.allClients.length}`);
            
            return filePath;
        } catch (error) {
            console.error('❌ Erro ao salvar arquivo:', error.message);
            throw error;
        }
    }

    async run(nome = '', filename = 'clientes_salao99.json') {
        try {
            console.log('=' .repeat(60));
            console.log('🏪 MIGRAÇÃO DE CLIENTES - SALÃO99');
            console.log('=' .repeat(60));
            
            await this.getAllClients(nome);
            
            if (this.allClients.length > 0) {
                await this.saveToFile(filename);
                
                console.log('\n' + '=' .repeat(60));
                console.log('✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!');
                console.log('=' .repeat(60));
                console.log(`📊 Clientes migrados: ${this.allClients.length}`);
                console.log(`💾 Arquivo salvo: ${filename}`);
            } else {
                console.log('\n⚠️ Nenhum cliente foi encontrado para migrar.');
            }
            
        } catch (error) {
            console.error('\n❌ ERRO NA MIGRAÇÃO:', error.message);
            process.exit(1);
        }
    }
}

// Execução do script
const migration = new Salao99Migration();

// Você pode filtrar por nome se necessário
// migration.run('João'); // Para buscar clientes com nome específico

// Ou buscar todos os clientes
migration.run();