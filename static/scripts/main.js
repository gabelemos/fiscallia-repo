//validando execução do script
console.log("Oi! Eu estou em execução...")

const leituraBtn = document.querySelector('.ler-button');
const copiarBtn = document.querySelector('.copiar-button');
const video = document.getElementById('qr-video');
const canvas = document.getElementById('qr-canvas');
const status = document.getElementById('qr-status');
const resultadoInput = document.getElementById('qr-result');

let scanInterval = null;
let streamRef = null;
let ultimoResultado = '';

function atualizarStatus(mensagem, sucesso = true) {
    status.textContent = mensagem;
    status.style.color = sucesso ? 'green' : 'red';
}

function stopScan() {
    if (scanInterval) {
        clearInterval(scanInterval);
        scanInterval = null;
    }
    if (streamRef) {
        streamRef.getTracks().forEach(track => track.stop());
        streamRef = null;
    }
    video.srcObject = null;
}

async function startScan() {
    try {
        stopScan();
        atualizarStatus('Inicializando câmera...');

        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
            audio: false
        });
        streamRef = stream;
        video.srcObject = stream;
        await video.play();

        const ctx = canvas.getContext('2d');
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 240;

        atualizarStatus('Apoiando a câmera no QR code...');

        scanInterval = setInterval(() => {
            if (video.readyState !== video.HAVE_ENOUGH_DATA) return;

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            if (code && code.data) {
                ultimoResultado = code.data;
                resultadoInput.value = ultimoResultado;
                atualizarStatus('QR CODE LIDO com sucesso!', true);
                stopScan();
            }
        }, 300);
    } catch (error) {
        console.error('Erro ao iniciar câmera:', error);
        atualizarStatus('Não foi possível realizar a leitura', false);
    }
}

leituraBtn.addEventListener('click', startScan);

copiarBtn.addEventListener('click', () => {
    if (!ultimoResultado) {
        atualizarStatus('Nenhum código para copiar', false);
        return;
    }
    ultimoResultado = ultimoResultado.split("chNFe=")[1].split("&n")[0];
    navigator.clipboard.writeText(ultimoResultado)
        .then(() => {
            atualizarStatus('Código copiado para a área de transferência!', true);
        })
        .catch(err => {
            console.error('Erro copiar:', err);
            atualizarStatus('Falha ao copiar o código', false);
        });
});

window.addEventListener('beforeunload', stopScan);

const nome = "https://nfce.sefaz.pe.gov.br:444/nfce-web/consultarNFCe?chNFe=262603017746280001076500505062577790506257772&nVersao=100...";

const resultado = nome.split("chNFe=")[1].split("&n")[0];

console.log(resultado);

