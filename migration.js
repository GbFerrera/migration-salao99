import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';

class Salao99Migration {
    constructor() {
        this.baseUrl = 'https://api.prd.salao99.com.br/apipro/erp/clientes.buscarLista';
        this.detailUrl = 'https://api.prd.salao99.com.br/apipro/erp/clientes.buscarPorId';
        this.limit = 20;
        this.allClients = [];
        this.clientDetails = [];
        
        // Headers atualizados com base no novo cURL fornecido
        this.headers = {
            'accept': 'application/json, text/plain, */*',
            'accept-language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            'api-version': '120',
            'autorizacao-usuario': '',
            'client-platform': 'browser',
            'colaborador': '189726',
            'content-type': 'application/json',
            'contexto-usuario': '1',
            'negocio': '29688',
            'origin': 'https://enterprise.salao99.com.br',
            'priority': 'u=0, i',
            'referer': 'https://enterprise.salao99.com.br/',
            'sec-ch-ua': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"macOS"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-site',
            'sec-gpc': '1',
            'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
        };

        // Cookies atualizados com base no novo cURL fornecido
        this.cookies = "_vwo_uuid_v2=D31C16C617C0A71C6CEECF50151D25F1F|a7f27c8d28f7af6663f0a6fb3d25c21e; _gid=GA1.3.290236511.1763752915; _gat_gtag_UA_113212457_1=1; ak_bmsc=441E52E9A2427E7BDE06CE804CF9306E~000000000000000000000000000000~YAAQMbLAF4bbRZuaAQAA0LTdpx2j1oYQv5e1ob+DuYffP5g/h/XBOqvtd+ZXrHzRX7PSmlTZxmVhPFllVeUkcmYBtWo64vr/PQsok5T33dDrkojZbHKkEHCbzc5cnKMTKMHegEY0nSkru0srC9OYUQ+o1W8zmRzhmfMh9nvlTq1bgfVih+t+t4hL8my2CITE04L+Kpc2v6cIP+c7FU2jLZVFG3pP7J2U/vO2wBECEeo0xVSNroH8if87yy6Eo5Mj/dXL5kKGumhDBly1+qqpQGhxbMneFoDZAIuA1uQs4RJnbSoPh0Lv5ys2BWPOY7u3g3DCMeIWA5TJN+Tl2XV2eSqyP94jFIvaokK47EiOMIkc8mePC5of3BfOsLHGb8PUq1LIT6pI1yX8NLl2ClinprFGzT+96+inY5MiulpVNtN5O20ri7uqbuehpx9iN9JKl2qObt1in873m6ln3ttU3j9+4YAG69ZfcOz8XqcdF3g+; _gcl_au=1.1.920220189.1763752916; AwinChannelCookie=direct; prism_254977369=83bab763-c16f-4fcf-bb87-7b64699dc8ed; _hjSession_3186601=eyJpZCI6ImUyMTQ2NzA2LWIxZjktNDdhNS1hM2ZiLTA5Yzg2MTUzZTQ4ZiIsImMiOjE3NjM3NTI5MTY4MDQsInMiOjAsInIiOjAsInNiIjowLCJzciI6MCwic2UiOjAsImZzIjoxLCJzcCI6MX0=; _fbp=fb.2.1763752916868.596516368686245924; _clck=1iso292%5E2%5Eg17%5E0%5E2151; kampyle_userid=15e5-e5f3-f386-0a5d-fd5c-bcaf-b8b1-1b63; accessToken=1763756542@eyJhbGciOiJSUzI1NiIsImtpZCI6Ilg1ZVhrNHh5b2pORnVtMWtsMll0djhkbE5QNC1jNTdkTzZRR1RWQndhTmsiLCJ0eXAiOiJKV1QifQ.eyJhdWQiOiJhODI2YzMzOC00MzczLTQwY2ItOWU5Yi1jMDk1MDMwN2U1MzUiLCJpc3MiOiJodHRwczovL2dib3RpY2FyaW9iMmNzYWxvZXMuYjJjbG9naW4uY29tLzc0YzQ4YzcxLTk4NmItNDgxZi04MmM4LTliNTM1ZjE3NjAxNi92Mi4wLyIsImV4cCI6MTc2Mzc1NjU0MiwibmJmIjoxNzYzNzUyOTQyLCJpZHAiOiJMb2NhbEFjY291bnQiLCJvaWQiOiJjYzA2ODgwYi0zYzM4LTQ3NWMtYTVkNi03ZjkzM2IzMzBjNTEiLCJzdWIiOiJjYzA2ODgwYi0zYzM4LTQ3NWMtYTVkNi03ZjkzM2IzMzBjNTEiLCJuYW1lIjoiR3VpbGhlcm1lIExheSIsImVtYWlscyI6WyJkb21sYXliYXJiZWFyaWFAZ21haWwuY29tIl0sInRmcCI6IkIyQ18xX1NBTE9FU19QUkQiLCJhenAiOiJhODI2YzMzOC00MzczLTQwY2ItOWU5Yi1jMDk1MDMwN2U1MzUiLCJ2ZXIiOiIxLjAiLCJpYXQiOjE3NjM3NTI5NDJ9.iRNDs-b9moanD_Gj4ZNaI07eweMElr2RuDLO8I4W7Z2qEWbx0klB_ov5Fr2I8diHH1CdVN6s7MUqPa0J1m20sqXyiyXFoK7rWSRf1OLvsa4Fe292gLgC3BMFcgDUbW_NkiC_QVFNJ8r6kNW039XlgnMBV2qv_6l4MB5w6R-6ily6cMXqive30_3hBQ56kG-tMu_4_ZgiLGQ99pUIDAeUrFOplgL3Ge_nOGv5Puku_49v5zZmMJNwFpqVcOc-MwwgydA1Bxzi8F7X0IxjYS5LVtXSj7NmFyHg5GZVwznOokq6mmJoNVNPHDDh83wPqouqeYaAv7LMfNX-VI8Iya5EYQ; profile=0ev+n8iRc4VYSsZ3nVgesfGmirBZq+7oaotD/rWAsrYw0PubSGkUvxFOFXza728XJoUksfOQK1LZLk8x; s99_negocio=29688; _hjSessionUser_3186601=eyJpZCI6IjUyY2VlMzJkLTg1MzYtNTNlYi1hZDA4LWFkY2Y0NjE4MjA0NiIsImNyZWF0ZWQiOjE3NjM3NTI5MTY4MDQsImV4aXN0aW5nIjp0cnVlfQ==; intercom-device-id-y7tl7oks=bed21584-abe8-440f-b7c4-92b200d279ea; bm_sv=8BF959A31F7A8DC6746C62E937BC19E7~YAAQMbLAF8L+RZuaAQAAWVXepx2tualokuyDXM5A17vqdkVT13k+oLuWYIrT0eONPO5rAZ8yb2XssgkdKJGM1BfsiYy40T0xuslK0ZspZtatehZ554A7mYC8oBXWWGcBqYFNtKr4YwoQCvCqzMWo61BNu2zcNhu+qpj3D5Toi332p1FCIC6DQq/dTPz6q1/iu/O3iMivSiskFsobAZeVIJn9nigWJ6Z+7PqsV0OX1Kw/w14If65ATAa73KSwrcGhqVh8Hw==~1; _clsk=spktau%5E1763752957838%5E5%5E1%5Eq.clarity.ms%2Fcollect; _ga=GA1.1.1046963584.1763752915; _ga_DC92SB96PN=GS2.1.s1763752918$o1$g1$t1763752959$j19$l0$h0; kampyleUserSession=1763752959290; kampyleUserSessionsCount=2; kampyleUserPercentile=10.102865776685665; kampyleSessionPageCounter=1; intercom-session-y7tl7oks=SEw4QzVIbWR3Yi9KU28yMHRsQks2MmpNZFBxaG1WeVhqanJyWHRBZ2tWeXNsTGIwQnpaSjBDa0FoemFHMmxlbFdFRERYK04yeFVWVC9qeXI3ajNkUnd6WXcvNCs3dFlaKzVad3FIdk90RVU9LS1qK1FBZHRuWGFSTlhtR09WMTFyS2pBPT0=--bb1b4433abfc699f7a93bffc7ac9dbcb86891950";

        this.headers['cookie'] = this.cookies;
    }

    formatBirthDate(dia, mes, ano) {
        if (!dia || !mes || !ano) {
            return null;
        }
        
        // Formatar para YYYY-MM-DD
        const diaFormatado = String(dia).padStart(2, '0');
        const mesFormatado = String(mes).padStart(2, '0');
        
        return `${ano}-${mesFormatado}-${diaFormatado}`;
    }

    async fetchClientDetails(clientId) {
        try {
            const url = `${this.detailUrl}?id=${clientId}`;
            
            const response = await axios.get(url, {
                headers: this.headers,
                timeout: 30000 // 30 segundos de timeout
            });

            const clientData = response.data;
            
            // Extrair nome, email, telefone, data de nascimento, CPF, sexo e instagram
            const extractedData = {
                id: clientData.id,
                nome: clientData.nome,
                email: clientData.usuario?.email || null,
                telefone: clientData.telefones?.[0]?.numero || null,
                cpf: clientData.cpf || null,
                sexo: clientData.sexo?.id || null,
                instagram: clientData.instagram || null,
                dataAniversario: this.formatBirthDate(clientData.diaNascimento, clientData.mesNascimento, clientData.anoNascimento)
            };

            return extractedData;
        } catch (error) {
            console.error(`❌ Erro ao buscar detalhes do cliente ${clientId}:`, error.message);
            return null;
        }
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

        console.log(`\n🎉 Busca inicial concluída! Total de clientes encontrados: ${this.allClients.length}`);
        
        // Agora buscar detalhes de cada cliente
        console.log('\n🔍 Buscando detalhes de cada cliente...\n');
        
        for (let i = 0; i < this.allClients.length; i++) {
            const client = this.allClients[i];
            console.log(`📋 Processando cliente ${i + 1}/${this.allClients.length} - ID: ${client.id}`);
            
            const clientDetails = await this.fetchClientDetails(client.id);
            if (clientDetails) {
                this.clientDetails.push(clientDetails);
            }
            
            // Pausa entre requisições para não sobrecarregar a API
            if (i < this.allClients.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }
        
        console.log(`\n🎉 Detalhes coletados! Total de clientes com detalhes: ${this.clientDetails.length}`);
        return this.clientDetails;
    }

    async saveToFile(filename = 'clientes_detalhados_salao99.json') {
        try {
            const filePath = path.resolve(filename);
            const dataToSave = {
                timestamp: new Date().toISOString(),
                total_clientes: this.clientDetails.length,
                clientes: this.clientDetails
            };

            await fs.writeFile(filePath, JSON.stringify(dataToSave, null, 2), 'utf8');
            console.log(`💾 Dados salvos em: ${filePath}`);
            console.log(`📁 Arquivo: ${filename}`);
            console.log(`📊 Total de registros: ${this.clientDetails.length}`);
            
            return filePath;
        } catch (error) {
            console.error('❌ Erro ao salvar arquivo:', error.message);
            throw error;
        }
    }

    async run(nome = '', filename = 'clientes_detalhados_salao99.json') {
        try {
            console.log('=' .repeat(60));
            console.log('🏪 MIGRAÇÃO DE CLIENTES - SALÃO99');
            console.log('=' .repeat(60));
            
            await this.getAllClients(nome);
            
            if (this.clientDetails.length > 0) {
                await this.saveToFile(filename);
                
                console.log('\n' + '=' .repeat(60));
                console.log('✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!');
                console.log('=' .repeat(60));
                console.log(`📊 Clientes migrados: ${this.clientDetails.length}`);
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