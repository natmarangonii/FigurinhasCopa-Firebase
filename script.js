import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signInWithPopup, 
    GoogleAuthProvider, 
    onAuthStateChanged, 
    signOut 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    query, 
    orderBy, 
    onSnapshot 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAnS1bEyrY-gXkrD0v2qKXmU0oHzo9SrKs",
  authDomain: "copanatalia-d99e1.firebaseapp.com",
  projectId: "copanatalia-d99e1",
  storageBucket: "copanatalia-d99e1.firebasestorage.app",
  messagingSenderId: "503064676279",
  appId: "1:503064676279:web:d72f631b3b441912f3ca32"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const GoogleProvider = new GoogleAuthProvider();

// Elementos DOM
const authScreen = document.getElementById('auth-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const figurinhaGrid = document.getElementById('figurinha-grid');

const inputEmail = document.getElementById('auth-email');
const inputSenha = document.getElementById('auth-senha');

const inputNome = document.getElementById('figurinha-nome');
const inputPosicao = document.getElementById('figurinha-posicao');
const inputNumero = document.getElementById('figurinha-numero');
const inputPais = document.getElementById('figurinha-pais');
const inputImagem = document.getElementById('figurinha-imagem');

onAuthStateChanged(auth, (user)=>{
    if(user){
        authScreen.classList.add('hidden');
        dashboardScreen.classList.remove('hidden');
        document.getElementById('user-display-name').textContent = user.displayName || user.email;
        carregarFigurinhas();
    }else{
        authScreen.classList.remove('hidden');
        dashboardScreen.classList.add('hidden');
        figurinhaGrid.innerHTML = '';
    }
});

// Login e Cadastro
document.getElementById('btn-cadastro').addEventListener('click', async () =>{
    const email = inputEmail.value.trim();
    const senha = inputSenha.value.trim();

    if(!email || !senha) return alert('Preencha email e senha!');
    try{
        await createUserWithEmailAndPassword(auth, email, senha);
        alert('Conta criada com sucesso!');
    }catch (e){ alert(e.message);}
});

document.getElementById('btn-login').addEventListener('click', async () =>{
    const email = inputEmail.value.trim();
    const senha = inputSenha.value.trim();

    if(!email || !senha) return alert('Preencha email e senha!');
    try{
        await signInWithEmailAndPassword(auth, email, senha);
    }catch (e){ alert(e.message);}
});

document.getElementById('btn-google').addEventListener('click', async()=>{
    try{
        await signInWithPopup(auth, GoogleProvider);
    }catch(e){
        alert('Erro Google: ' + e.message);
    }
});

document.getElementById('btn-logout').addEventListener('click', () => signOut(auth));

document.getElementById('btn-cadastrar').addEventListener('click', async()=>{
    const nome = inputNome.value.trim();
    const posicao = inputPosicao.value;
    const numero = inputNumero.value.trim();
    const pais = inputPais.value.trim();
    const imagem = inputImagem.value.trim();

    if(!nome || !numero || !pais) return alert('Preencha os campos obrigatórios!');

    try{
        await addDoc(collection(db, "figurinhas"),{
            nome,
            posicao,
            numero: Number(numero),
            pais,
            imagem
        });
        inputNome.value = '';
        inputNumero.value = '';
        inputPais.value = '';
        inputImagem.value = '';
        inputPosicao.value = 'Goleiro';
    } catch (e) {
        console.error(e);
        alert('Erro ao cadastrar: ' + e.message);
    }
});

function carregarFigurinhas(){
    const q = query(collection(db,"figurinhas"), orderBy("nome", "asc"));

    onSnapshot(q,(snapshot)=>{
        figurinhaGrid.innerHTML = '';
        if(snapshot.empty){
            figurinhaGrid.innerHTML = '<p class="loading-text">Nenhuma figurinha cadastrada</p>';
            return;
        }
        snapshot.forEach((doc) => {
            const f = doc.data();
            const imgUrl = f.imagem || "https://http2.mlstatic.com/D_NQ_NP_2X_992199-MLB110156572446_042026-F.webp";

            const card = document.createElement('div')
            card.classList.add('figurinha-card');
            card.innerHTML = `
            <div class="figurinha-img-wrapper">
                <img src="${imgUrl}" class="figurinha-img" alt="${f.nome}">
                <span class="camisa-badge">${f.numero}</span>
            </div>
            <div class="figurinha-info">
                <h4>${f.nome}</h4>
                <p class="figurinha-posicao">${f.posicao}</p>
                <span class="figurinha-pais">${f.pais}</span>
            </div>
            `;
            figurinhaGrid.appendChild(card);
        })
    }, (error) => {
        console.error('Erro ao carregar:', error);
    })
}