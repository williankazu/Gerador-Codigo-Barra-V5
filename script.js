 
        let products = [];
        let editingId = null;
        
        // Carregar produtos do localStorage
        window.addEventListener('DOMContentLoaded', function() {
            const saved = localStorage.getItem('products');
            if (saved) {
                products = JSON.parse(saved);
                renderProducts();
            }
        });
    
        
        // Salvar produtos no localStorage
        function saveProducts() {
            localStorage.setItem('products', JSON.stringify(products));
        }
        
        // Gerar código automático (EAN13)
        function generateAutoCode() {
            const codeType = document.getElementById('codeType').value;
            let code = '';
            
            if (codeType === 'EAN13') {
                // Gera 12 dígitos aleatórios e calcula o dígito verificador
                const randomDigits = Array.from({length: 12}, () => Math.floor(Math.random() * 10)).join('');
                const checkDigit = calculateEAN13CheckDigit(randomDigits);
                code = randomDigits + checkDigit;
            } else if (codeType === 'EAN8') {
                // Gera 7 dígitos aleatórios e calcula o dígito verificador
                const randomDigits = Array.from({length: 7}, () => Math.floor(Math.random() * 10)).join('');
                const checkDigit = calculateEAN8CheckDigit(randomDigits);
                code = randomDigits + checkDigit;
            } else if (codeType === 'UPC') {
                // Gera 11 dígitos aleatórios e calcula o dígito verificador
                const randomDigits = Array.from({length: 11}, () => Math.floor(Math.random() * 10)).join('');
                const checkDigit = calculateUPCCheckDigit(randomDigits);
                code = randomDigits + checkDigit;
            } else if (codeType === 'CODE128' || codeType === 'CODE39') {
                // Gera código alfanumérico de 10 caracteres
                code = Array.from({length: 10}, () => {
                    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
                    return chars[Math.floor(Math.random() * chars.length)];
                }).join('');
            } else if (codeType === 'QRCODE') {
                // Gera UUID simples para QR Code
                code = 'QR-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
            }
            
            document.getElementById('productCode').value = code;
            showNotification('Código gerado automaticamente!', 'is-success');
        }
        
        // Calcular dígito verificador EAN13
        function calculateEAN13CheckDigit(code) {
            let sum = 0;
            for (let i = 0; i < 12; i++) {
                sum += parseInt(code[i]) * (i % 2 === 0 ? 1 : 3);
            }
            return (10 - (sum % 10)) % 10;
        }
        
        // Calcular dígito verificador EAN8
        function calculateEAN8CheckDigit(code) {
            let sum = 0;
            for (let i = 0; i < 7; i++) {
                sum += parseInt(code[i]) * (i % 2 === 0 ? 3 : 1);
            }
            return (10 - (sum % 10)) % 10;
        }
        
        // Calcular dígito verificador UPC
        function calculateUPCCheckDigit(code) {
            let sum = 0;
            for (let i = 0; i < 11; i++) {
                sum += parseInt(code[i]) * (i % 2 === 0 ? 3 : 1);
            }
            return (10 - (sum % 10)) % 10;
        }
        
        // Adicionar/Editar Produto
        document.getElementById('productForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const product = {
                id: editingId || Date.now(),
                description: document.getElementById('productDescription').value,
                unit: document.getElementById('productUnit').value,
                code: document.getElementById('productCode').value,
                codeType: document.getElementById('codeType').value,
                selected: false
            };
            
            if (editingId) {
                const index = products.findIndex(p => p.id === editingId);
                products[index] = product;
                editingId = null;
                document.getElementById('btnText').textContent = 'Adicionar';
                document.getElementById('addBtn').classList.remove('is-warning');
                document.getElementById('addBtn').classList.add('is-primary');
            } else {
                products.push(product);
            }
            
            saveProducts();
            renderProducts();
            this.reset();
        });
        
        // Renderizar lista de produtos
        function renderProducts() {
            const list = document.getElementById('productList');
            document.getElementById('productCount').textContent = products.length;
            
            if (products.length === 0) {
                list.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p class="title is-5">Nenhum produto adicionado</p>
                        <p class="subtitle is-6">Adicione produtos usando o formulário acima</p>
                    </div>
                `;
                return;
            }
            
            list.innerHTML = products.map(product => `
                <div class="box product-card ${product.selected ? 'selected' : ''}" data-id="${product.id}">
                    <div class="columns is-vcentered is-mobile">
                        <div class="column is-narrow">
                            <label class="checkbox">
                                <input type="checkbox" ${product.selected ? 'checked' : ''} 
                                       onchange="toggleSelect(${product.id})">
                            </label>
                        </div>
                        <div class="column">
                            <div style="display: flex; align-items: flex-start; gap: 10px;">
                                <div style="flex: 1;">
                                    <p class="title is-5" style="margin-bottom: 0.5rem;">${product.description}</p>
                                    <p class="subtitle is-6" style="margin-bottom: 0;">
                                        Unidade: ${product.unit} | Código: ${product.code} | 
                                        Tipo: ${product.codeType === 'QRCODE' ? 'QR Code' : 'Código de Barras'}
                                    </p>
                                </div>
                                <button class="button is-small is-light" onclick="copyDescription(${product.id})" title="Copiar descrição completa" style="flex-shrink: 0;">
                                    <span class="icon">
                                        <i class="fas fa-copy"></i>
                                    </span>
                                </button>
                            </div>
                        </div>
                        <div class="column is-narrow">
                            <div class="buttons">
                                <button class="button is-small is-link" onclick="copyCode(${product.id})" title="Copiar código">
                                    <span class="icon"><i class="fas fa-barcode"></i></span>
                                    <span>Código</span>
                                </button>
                                <button class="button is-small is-warning" onclick="editProduct(${product.id})" title="Editar produto">
                                    <span class="icon"><i class="fas fa-edit"></i></span>
                                </button>
                                <button class="button is-small is-danger" onclick="deleteProduct(${product.id})" title="Excluir produto">
                                    <span class="icon"><i class="fas fa-trash"></i></span>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="code-display" id="code-${product.id}"></div>
                </div>
            `).join('');
            
            // Gerar códigos
            products.forEach(product => {
                generateCode(product);
            });
        }
        
        // Gerar código de barras ou QR Code
        function generateCode(product) {
            const container = document.getElementById(`code-${product.id}`);
            if (!container) return;
            
            container.innerHTML = '';
            
            if (product.codeType === 'QRCODE') {
                const qrDiv = document.createElement('div');
                qrDiv.style.display = 'inline-block';
                container.appendChild(qrDiv);
                
                new QRCode(qrDiv, {
                    text: product.code,
                    width: 200,
                    height: 200
                });
            } else {
                const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                container.appendChild(svg);
                
                try {
                    JsBarcode(svg, product.code, {
                        format: product.codeType,
                        width: 2,
                        height: 100,
                        displayValue: true
                    });
                } catch (e) {
                    container.innerHTML = '<p class="has-text-danger">Erro ao gerar código: ' + e.message + '</p>';
                }
            }
        }
        
        // Toggle seleção
        function toggleSelect(id) {
            const product = products.find(p => p.id === id);
            product.selected = !product.selected;
            saveProducts();
            renderProducts();
        }
        
        // Selecionar todos
        function selectAll() {
            const allSelected = products.every(p => p.selected);
            products.forEach(p => p.selected = !allSelected);
            saveProducts();
            renderProducts();
        }
        
        // Copiar descrição
        function copyDescription(id) {
            const product = products.find(p => p.id === id);
            const text = `${product.description} - ${product.unit}`;
            navigator.clipboard.writeText(text).then(() => {
                showNotification('Descrição copiada!', 'is-success');
            });
        }
        
        // Copiar código
        function copyCode(id) {
            const product = products.find(p => p.id === id);
            navigator.clipboard.writeText(product.code).then(() => {
                showNotification('Código copiado!', 'is-success');
            });
        }
        
        // Editar produto
        function editProduct(id) {
            const product = products.find(p => p.id === id);
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productUnit').value = product.unit;
            document.getElementById('productCode').value = product.code;
            document.getElementById('codeType').value = product.codeType;
            
            editingId = id;
            document.getElementById('btnText').textContent = 'Atualizar';
            document.getElementById('addBtn').classList.remove('is-primary');
            document.getElementById('addBtn').classList.add('is-warning');
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        
        // Excluir produto
        function deleteProduct(id) {
            if (confirm('Deseja realmente excluir este produto?')) {
                products = products.filter(p => p.id !== id);
                saveProducts();
                renderProducts();
                showNotification('Produto excluído!', 'is-warning');
            }
        }
        
        // Excluir selecionados
        function deleteSelected() {
            const selected = products.filter(p => p.selected);
            if (selected.length === 0) {
                showNotification('Nenhum produto selecionado!', 'is-warning');
                return;
            }
            
            if (confirm(`Deseja realmente excluir ${selected.length} produto(s)?`)) {
                products = products.filter(p => !p.selected);
                saveProducts();
                renderProducts();
                showNotification('Produtos excluídos!', 'is-warning');
            }
        }
        
        // Imprimir selecionados
        function printSelected() {
            const selected = products.filter(p => p.selected);
            if (selected.length === 0) {
                showNotification('Selecione produtos para imprimir!', 'is-warning');
                return;
            }
            
            const printArea = document.getElementById('printArea');
            printArea.innerHTML = '';
            
            selected.forEach(product => {
                const item = document.createElement('div');
                item.className = 'print-item';
                item.innerHTML = `
                    <h4 style="margin: 0 0 10px 0; font-size: 14px; font-weight: bold;">${product.description}</h4>
                    <p style="margin: 0 0 10px 0; font-size: 12px;">Unidade: ${product.unit}</p>
                    <div id="print-code-${product.id}" style="text-align: center;"></div>
                `;
                printArea.appendChild(item);
            });
            
            // Gerar códigos para impressão
            setTimeout(() => {
                selected.forEach(product => {
                    const container = document.getElementById(`print-code-${product.id}`);
                    if (product.codeType === 'QRCODE') {
                        new QRCode(container, {
                            text: product.code,
                            width: 150,
                            height: 150
                        });
                    } else {
                        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                        container.appendChild(svg);
                        JsBarcode(svg, product.code, {
                            format: product.codeType,
                            width: 2,
                            height: 60,
                            displayValue: true
                        });
                    }
                });
                
                setTimeout(() => window.print(), 500);
            }, 100);
        }
        
        // Toggle dropdown exportar
        function toggleExport() {
            document.getElementById('exportDropdown').classList.toggle('is-active');
        }
        
        // Fechar dropdown ao clicar fora
        document.addEventListener('click', function(e) {
            if (!e.target.closest('#exportDropdown')) {
                document.getElementById('exportDropdown').classList.remove('is-active');
            }
        });
        
        // Exportar dados
        function exportData(format) {
            if (products.length === 0) {
                showNotification('Nenhum produto para exportar!', 'is-warning');
                return;
            }
            
            const data = products.map(p => ({
                'Descrição': p.description,
                'Unidade': p.unit,
                'Código': p.code,
                'Tipo': p.codeType
            }));
            
            if (format === 'csv') {
                const csv = Papa.unparse(data);
                downloadFile(csv, 'produtos.csv', 'text/csv');
            } else if (format === 'excel') {
                const ws = XLSX.utils.json_to_sheet(data);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'Produtos');
                XLSX.writeFile(wb, 'produtos.xlsx');
            } else if (format === 'pdf') {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                
                doc.setFontSize(18);
                doc.text('Lista de Produtos', 14, 20);
                
                let y = 35;
                data.forEach((item, index) => {
                    if (y > 270) {
                        doc.addPage();
                        y = 20;
                    }
                    
                    doc.setFontSize(12);
                    doc.text(`${index + 1}. ${item['Descrição']}`, 14, y);
                    doc.setFontSize(10);
                    doc.text(`   Unidade: ${item['Unidade']} | Código: ${item['Código']} | Tipo: ${item['Tipo']}`, 14, y + 6);
                    y += 15;
                });
                
                doc.save('produtos.pdf');
            }
            
            showNotification(`Exportado para ${format.toUpperCase()}!`, 'is-success');
            document.getElementById('exportDropdown').classList.remove('is-active');
        }
        
        // Importar arquivo
        document.getElementById('importFile').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            
            if (file.name.endsWith('.csv')) {
                reader.onload = function(e) {
                    const csv = e.target.result;
                    const parsed = Papa.parse(csv, { header: true });
                    
                    parsed.data.forEach(row => {
                        if (row['Descrição'] && row['Código']) {
                            products.push({
                                id: Date.now() + Math.random(),
                                description: row['Descrição'],
                                unit: row['Unidade'] || 'un',
                                code: row['Código'],
                                codeType: row['Tipo'] || 'CODE128',
                                selected: false
                            });
                        }
                    });
                    
                    saveProducts();
                    renderProducts();
                    showNotification('Produtos importados com sucesso!', 'is-success');
                };
                reader.readAsText(file);
            } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                reader.onload = function(e) {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const rows = XLSX.utils.sheet_to_json(firstSheet);
                    
                    rows.forEach(row => {
                        if (row['Descrição'] && row['Código']) {
                            products.push({
                                id: Date.now() + Math.random(),
                                description: row['Descrição'],
                                unit: row['Unidade'] || 'un',
                                code: row['Código'],
                                codeType: row['Tipo'] || 'CODE128',
                                selected: false
                            });
                        }
                    });
                    
                    saveProducts();
                    renderProducts();
                    showNotification('Produtos importados com sucesso!', 'is-success');
                };
                reader.readAsArrayBuffer(file);
            }
            
            e.target.value = '';
        });
        
        // Download de arquivo
        function downloadFile(content, fileName, mimeType) {
            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            URL.revokeObjectURL(url);
        }
        
        // Mostrar notificação
        function showNotification(message, type) {
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.style.position = 'fixed';
            notification.style.top = '20px';
            notification.style.right = '20px';
            notification.style.zIndex = '9999';
            notification.style.minWidth = '250px';
            notification.innerHTML = `
                <button class="delete" onclick="this.parentElement.remove()"></button>
                ${message}
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    