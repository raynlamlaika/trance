
function b64(num) {
  // pad to keep fixed length so IDs sort lexicographically
  const str = String(num).padStart(4, '0');
  return btoa(str).replace(/=+$/, ''); // strip '=' padding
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