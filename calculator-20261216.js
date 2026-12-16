'use strict';
function measure(kind, raw) {
  const price=kind==='cost', qty=price?4:5;
  if(raw.length!==qty||raw.some(t=>!t.trim())) return {error:price?'Заполните все поля. Если дополнительных расходов нет, укажите 0.':'Укажите размеры, количество и вес одного места.'};
  const vals=raw.map(t=>t.trim().replace(/[\u00A0\u202F ]/g,'').replace(',','.'));
  if(vals.some(t=>!(/^\d+(?:\.\d{1,2})?$/.test(t)))) return {error:'Введите неотрицательные числа, до двух знаков после запятой.'};
  const nums=vals.map(Number);
  const fmt=(n,d=2)=>n.toLocaleString('ru-RU',{maximumFractionDigits:d});
  if(price){
    const [a,b,x,y]=nums.map(n=>Math.round(n*100));
    if(nums.some(v=>v>1000000000)||a===0||b===0)return {error:'Укажите две положительные ставки. Максимум для одного поля составляет 1 млрд ₽.'};
    const left=a+x,right=b+y,diff=Math.abs(left-right);
    const desc=diff===0?'Стоимость одинакова.':'Вариант '+(left<right?'А':'Б')+' дешевле на '+fmt(diff/100)+' ₽ ('+fmt(diff*100/Math.max(left,right))+'%).';
    return {text:'А — '+fmt(left/100)+' ₽. Б — '+fmt(right/100)+' ₽.\n'+desc,left,right,diff};
  }
  const [l,w,h,n,m]=nums;
  if(nums.some(v=>v<=0)||!Number.isInteger(n)||n>100000||Math.max(l,w,h)>10000||m>1000000)return {error:'Проверьте размеры и вес. Все значения должны быть больше нуля. Количество мест от 1 до 100 000, только целое число.'};
  const volume=l*w*h*n/1e6,weight=m*n;
  return {text:'Объём партии — '+(volume<0.000001?'менее 0,000001':fmt(volume,6))+' м³.\nМасса с упаковкой — '+fmt(weight)+' кг.',volume,weight};
}
if(typeof document!=='undefined'){
  const root=document.querySelector('[data-kind]');
  const fields=[...root.querySelectorAll('input')], out=root.querySelector('output');
  const prompt=out.textContent;
  function resetResult(){out.textContent=prompt;out.classList.remove('bad')}
  function run(){
    const val=measure(root.dataset.kind,fields.map(input=>input.value));
    out.classList.toggle('bad',!!val.error);
    out.textContent=val.error||val.text;
  }
  root.addEventListener('input',resetResult);
  root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();run()}});
  root.querySelector('[data-run]').addEventListener('click',run);
  root.querySelector('[data-clear]').addEventListener('click',()=>{fields.forEach(el=>{el.value=''});resetResult();fields[0].focus()});
}
if(typeof module!=='undefined')module.exports=measure;
