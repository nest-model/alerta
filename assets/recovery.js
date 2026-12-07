(() => {
  const params=new URLSearchParams(location.hash.slice(1));
  if(params.get('type')!=='recovery' || !params.get('access_token')) return;
  let token=params.get('access_token');
  history.replaceState(null,'',location.pathname+location.search);
  addEventListener('DOMContentLoaded',()=>{
    const box=document.createElement('main');
    box.className='wrap';
    box.style.maxWidth='30rem';
    box.innerHTML='<h1>Новый пароль</h1><form><label>Пароль Alerta<input type="password" autocomplete="new-password" minlength="8" required></label><button class="btn btn-red">Сохранить пароль</button></form><p role="status"></p>';
    document.body.replaceChildren(box);
    const form=box.querySelector('form'), status=box.querySelector('p');
    form.onsubmit=async event=>{
      event.preventDefault();
      const button=form.querySelector('button');button.disabled=true;
      try {
        const response=await fetch('https://mutxeactljgbuygzfhim.supabase.co/auth/v1/user',{method:'PUT',redirect:'error',headers:{
          apikey:'sb_publishable_jP3Or0wZmih1WV32xGLf6A_QNIbM9Z8',Authorization:'Bearer '+token,'Content-Type':'application/json'},
          body:JSON.stringify({password:form.querySelector('input').value})});
        if(!response.ok)throw Error();
        token='';form.remove();status.textContent='Пароль сохранён. Открой Alerta и войди с новым паролем.';
      } catch {status.textContent='Не удалось изменить пароль. Проверь соединение и срок действия письма.';}
      button.disabled=false;
    };
  });
})();
