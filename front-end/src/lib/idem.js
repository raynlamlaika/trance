
function b64(num) {
  const str = String(num).padStart(4, '0');
  return btoa(str).replace(/=+$/, '');
}


export function createIdem(date = new Date()) {
  const year   = date.getFullYear();     
  const month  = date.getMonth() + 1;    
  const day    = date.getDate();         
  const hour   = date.getHours();        
  const minute = date.getMinutes();      
  const second = date.getSeconds();      
  const ms     = date.getMilliseconds();

  return (
    `${year}%${b64(year)}` +
    `&${month}#${b64(month)}` +
    `!${day}*${b64(day)}` +
    `;${hour}?${b64(hour)}` +
    `$${minute}%${second}` +
    `$${ms}`
  );
}