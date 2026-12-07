function setCookie(cname, cvalue, exdays) {
  const d = new Date();
  d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
  let expires = "expires="+d.toUTCString();
  // SameSite=Lax still travels on the top-level redirect back from a battery.
  // Secure only where it can be honoured, so local http testing keeps working.
  let flags = ";path=/;SameSite=Lax";
  if (location.protocol === "https:") {
    flags += ";Secure";
  }
  document.cookie = cname + "=" + cvalue + ";" + expires + flags;
}

function getCookie(cname) {
  let name = cname + "=";
  let ca = document.cookie.split(';');
  for(let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) == ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length);
    }
  }
  return "";
}

