const API = '/propaganda';
const $ = id => document.getElementById(id);
const campos = ['id_propaganda','titulo','descricao','texto_botao','link_destino','ordem','ativo','imagem'];
const form = $('propagandaForm');
const fields = $('formFields');
const tbody = $('tabelaPropagandas');
let modo = 'inicial';
let imagemAtual = '';
let lista = [];

function mensagem(msg, tipo='success') {
    const el=document.createElement('div');
    el.className=`message ${tipo}`;
    el.textContent=msg;
    $('messageContainer').appendChild(el);
    setTimeout(()=>el.remove(),4000);
}
async function request(url, options={}) {
    const r=await fetch(url,{credentials:'include',...options});
    const data=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(data.error||'Falha na requisição.');
    return data;
}
function aba(nome) {
    document.querySelectorAll('.crud-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===nome));
    $('secaoDados').classList.toggle('crud-visible',nome==='dados');
    $('secaoTabela').classList.toggle('crud-visible',nome==='tabela');
    document.querySelector('.crud-tabs').classList.toggle('show-table',nome==='tabela');
}
document.querySelectorAll('.crud-tab').forEach(b=>b.addEventListener('click',()=>aba(b.dataset.tab)));
function setModo(novo) {
    modo=novo;
    const editando=novo==='incluindo'||novo==='alterando';
    fields.disabled=!editando;
    $('searchId').disabled=editando;
    $('btnBuscar').hidden=editando;
    $('btnIncluir').hidden=novo!=='inicial';
    $('btnAlterar').hidden=novo!=='consultado';
    $('btnExcluir').hidden=novo!=='consultado';
    $('btnSalvar').hidden=!editando;
    $('tituloFormulario').textContent=novo==='alterando'?'Alterar propaganda':novo==='incluindo'?'Cadastrar propaganda':'Dados da propaganda';
    $('id_propaganda').disabled=true;
    $('ativo').disabled=!editando;
    $('imagem').disabled=!editando;
}
function limpar() {
    form.reset(); $('id_propaganda').value=''; $('ordem').value=0;
    $('texto_botao').value='COMPRE AGORA'; $('link_destino').value='/menu';
    $('ativo').checked=true; imagemAtual='';
    $('previewImagem').hidden=true; $('previewImagem').removeAttribute('src');
    $('semPreview').hidden=false;
}
function preencher(p) {
    $('id_propaganda').value=p.id_propaganda;
    $('titulo').value=p.titulo||''; $('descricao').value=p.descricao||'';
    $('texto_botao').value=p.texto_botao||'SAIBA MAIS';
    $('link_destino').value=p.link_destino||'/menu';
    $('ordem').value=p.ordem??0; $('ativo').checked=!!p.ativo;
    imagemAtual=p.imagem||'';
    if(imagemAtual){$('previewImagem').src=imagemAtual;$('previewImagem').hidden=false;$('semPreview').hidden=true;}
    else{$('previewImagem').hidden=true;$('semPreview').hidden=false;}
}
async function carregar() {
    try {
        lista=await request(API);
        tbody.replaceChildren();
        if(!lista.length){tbody.innerHTML='<tr><td colspan="5">Nenhuma propaganda cadastrada.</td></tr>';return;}
        lista.forEach(p=>{
            const tr=document.createElement('tr');
            const img=document.createElement('img'); img.src=p.imagem; img.alt=p.titulo;
            const tdImg=document.createElement('td');tdImg.appendChild(img);
            [p.id_propaganda,tdImg,p.titulo,p.ordem,p.ativo?'Ativa':'Inativa'].forEach(v=>{
                const td=document.createElement('td');
                if(v instanceof HTMLElement) td.appendChild(v); else td.textContent=v??'';
                tr.appendChild(td);
            });
            tr.addEventListener('click',()=>buscar(p.id_propaganda));
            tbody.appendChild(tr);
        });
    } catch(e){mensagem(e.message,'error');}
}
async function buscar(id=$('searchId').value) {
    if(!id){mensagem('Informe o ID da propaganda.','error');return;}
    try{const p=await request(`${API}/${id}`);preencher(p);$('searchId').value=p.id_propaganda;setModo('consultado');aba('dados');}
    catch(e){mensagem(e.message,'error');}
}
function iniciarInclusao(){limpar();$('searchId').value='';setModo('incluindo');aba('dados');$('titulo').focus();}
function cancelar(){limpar();$('searchId').value='';setModo('inicial');}
function formData() {
    const fd=new FormData();
    fd.append('titulo',$('titulo').value.trim());
    fd.append('descricao',$('descricao').value.trim());
    fd.append('texto_botao',$('texto_botao').value.trim());
    fd.append('link_destino',$('link_destino').value.trim()||'/menu');
    fd.append('ordem',$('ordem').value||'0');
    fd.append('ativo',String($('ativo').checked));
    if($('imagem').files[0]) fd.append('imagem',$('imagem').files[0]);
    return fd;
}
form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    try{
        const id=$('id_propaganda').value;
        const fd=formData();
        await request(modo==='incluindo'?API:`${API}/${id}`,{method:modo==='incluindo'?'POST':'PUT',body:fd});
        mensagem(modo==='incluindo'?'Propaganda cadastrada!':'Propaganda atualizada!');
        cancelar();await carregar();aba('tabela');
    }catch(e){mensagem(e.message,'error');}
});
async function excluir(){
    const id=$('id_propaganda').value;
    if(!id||!confirm('Deseja realmente excluir esta propaganda?'))return;
    try{await request(`${API}/${id}`,{method:'DELETE'});mensagem('Propaganda excluída.');cancelar();await carregar();}
    catch(e){mensagem(e.message,'error');}
}
$('btnBuscar').addEventListener('click',()=>buscar());
$('searchId').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();buscar();}});
$('btnIncluir').addEventListener('click',iniciarInclusao);
$('btnAlterar').addEventListener('click',()=>setModo('alterando'));
$('btnExcluir').addEventListener('click',excluir);
$('btnCancelar').addEventListener('click',cancelar);
$('imagem').addEventListener('change',()=>{
    const file=$('imagem').files[0];if(!file)return;
    if(!file.type.startsWith('image/')){mensagem('Selecione um arquivo de imagem.','error');$('imagem').value='';return;}
    $('previewImagem').src=URL.createObjectURL(file);$('previewImagem').hidden=false;$('semPreview').hidden=true;
});
setModo('inicial');carregar();
