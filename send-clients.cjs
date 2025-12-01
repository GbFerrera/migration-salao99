const fs = require('fs');
const path = require('path');

// Importa fetch para Node.js (se não estiver disponível)
let fetch;
try {
    fetch = globalThis.fetch;
} catch (error) {
    // Para versões mais antigas do Node.js, pode precisar instalar node-fetch
    console.log('⚠️  Fetch não disponível globalmente. Tentando usar node-fetch...');
    try {
        fetch = require('node-fetch');
    } catch (e) {
        console.error('❌ Por favor, instale node-fetch: npm install node-fetch');
        process.exit(1);
    }
}

class ClientSender {
    constructor() {
        // Permite apontar para Link Calendar via variável de ambiente
        this.apiUrl = process.env.CALENDAR_API_URL || 'https://api.linkcallendar.com/clients';
        this.inputFile = path.join(__dirname, 'clientes_detalhados_salao99.json');
        this.successCount = 0;
        this.errorCount = 0;
        this.errors = [];
        
        // Headers padrão para a API
        this.headers = {
            'Content-Type': 'application/json',
            // Permite sobrescrever via variável de ambiente COMPANY_ID
            'company_id': process.env.COMPANY_ID || '11'
        };
    }

    /**
     * Carrega os dados dos clientes do arquivo JSON
     */
    loadClients() {
        try {
            console.log('📂 Carregando dados dos clientes...');
            const data = fs.readFileSync(this.inputFile, 'utf8');
            const jsonData = JSON.parse(data);
            
            console.log(`✅ ${jsonData.total_clientes} clientes carregados do arquivo`);
            return jsonData.clientes;
        } catch (error) {
            console.error('❌ Erro ao carregar arquivo de clientes:', error.message);
            throw error;
        }
    }

    /**
     * Mapeia os dados do cliente para o formato da API
     */
    mapClientData(cliente) {
        // Função para limpar telefone (remover caracteres especiais)
        const cleanPhone = (phone) => {
            if (!phone) return '11999999999'; // Telefone padrão
            return phone.replace(/\D/g, ''); // Remove tudo que não é dígito
        };

        // Função para gerar email padrão
        const generateDefaultEmail = (nome, id) => {
            if (!nome) return `cliente${id}@exemplo.com`;
            // Pega as primeiras palavras do nome e remove acentos
            const cleanName = nome.toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '') // Remove acentos
                .replace(/\s+/g, '.')
                .replace(/[^a-z0-9.]/g, ''); // Remove caracteres especiais
            return `${cleanName}${id}@exemplo.com`;
        };

        // Função para gerar senha padrão
        const generateDefaultPassword = (nome) => {
            if (!nome) return 'cliente123';
            // Pega as primeiras 3 letras do nome + 123
            const cleanName = nome.toLowerCase().replace(/\s+/g, '').substring(0, 3);
            return cleanName + '123';
        };

        // Função para formatar data de aniversário
        const formatBirthday = (dataAniversario) => {
            if (!dataAniversario) return null;
            // Se já está no formato YYYY-MM-DD, retorna como está
            if (dataAniversario.match(/^\d{4}-\d{2}-\d{2}$/)) {
                return dataAniversario;
            }
            return null;
        };

        // Garantir que todos os campos obrigatórios tenham valores
        const name = cliente.nome || 'Cliente Sem Nome';
        const email = cliente.email || generateDefaultEmail(cliente.nome, cliente.id);
        const phone_number = cleanPhone(cliente.telefone);
        const password = generateDefaultPassword(cliente.nome);

        return {
            name: name,
            email: email,
            phone_number: phone_number,
            document: cliente.cpf || null,
            password: password,
            birthday: formatBirthday(cliente.dataAniversario)
        };
    }

    /**
     * Envia um cliente para a API
     */
    async sendClient(clientData, index) {
        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(clientData)
            });

            if (response.ok) {
                const result = await response.json();
                this.successCount++;
                console.log(`✅ Cliente ${index + 1} enviado: ${clientData.name}`);
                return { success: true, data: result };
            } else {
                const errorText = await response.text();
                const error = `HTTP ${response.status}: ${errorText}`;
                this.errorCount++;
                this.errors.push({
                    cliente: clientData.name,
                    error: error
                });
                console.log(`❌ Erro ao enviar cliente ${index + 1} (${clientData.name}): ${error}`);
                return { success: false, error: error };
            }
        } catch (error) {
            this.errorCount++;
            this.errors.push({
                cliente: clientData.name,
                error: error.message
            });
            console.log(`❌ Erro de conexão para cliente ${index + 1} (${clientData.name}): ${error.message}`);
            return { success: false, error: error.message };
        }
    }

    /**
     * Processa todos os clientes
     */
    async processAllClients() {
        try {
            const clientes = this.loadClients();
            
            console.log('\n🚀 Iniciando envio dos clientes para a API...');
            console.log(`📡 API URL: ${this.apiUrl}`);
            console.log(`🏢 Company ID: ${this.headers.company_id}\n`);

            for (let i = 0; i < clientes.length; i++) {
                const cliente = clientes[i];
                const clientData = this.mapClientData(cliente);
                
                // Só envia se tiver pelo menos nome, email ou telefone
                if (!clientData.name && !clientData.email && !clientData.phone_number) {
                    console.log(`⚠️  Pulando cliente ${i + 1}: dados insuficientes`);
                    continue;
                }

                await this.sendClient(clientData, i);
                
                // Rate limiting: pausa de 100ms entre requisições
                await new Promise(resolve => setTimeout(resolve, 100));
            }

            this.showSummary();
            
        } catch (error) {
            console.error('❌ Erro durante o processamento:', error.message);
            throw error;
        }
    }

    /**
     * Mostra resumo do processamento
     */
    showSummary() {
        console.log('\n📊 RESUMO DO PROCESSAMENTO');
        console.log('================================');
        console.log(`✅ Clientes enviados com sucesso: ${this.successCount}`);
        console.log(`❌ Clientes com erro: ${this.errorCount}`);
        console.log(`📈 Taxa de sucesso: ${((this.successCount / (this.successCount + this.errorCount)) * 100).toFixed(2)}%`);
        
        if (this.errors.length > 0) {
            console.log('\n❌ ERROS ENCONTRADOS:');
            this.errors.forEach((error, index) => {
                console.log(`${index + 1}. ${error.cliente}: ${error.error}`);
            });
        }
    }

    /**
     * Executa o processo completo
     */
    async run() {
        try {
            console.log('🎯 INICIANDO ENVIO DE CLIENTES PARA API LOCAL');
            console.log('==============================================\n');
            
            await this.processAllClients();
            
            console.log('\n🎉 Processo concluído!');
            
        } catch (error) {
            console.error('\n💥 Erro fatal:', error.message);
            process.exit(1);
        }
    }
}

// Executa o script se for chamado diretamente
if (require.main === module) {
    const sender = new ClientSender();
    sender.run();
}

module.exports = ClientSender;