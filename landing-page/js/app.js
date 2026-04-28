document.addEventListener('DOMContentLoaded', () => {
  initDesignSystemPanel();
  initFormValidation();
  initScrollAnimations();
});

function initDesignSystemPanel() {
  const panel = document.getElementById('ds-panel');
  const toggle = document.getElementById('ds-toggle');
  const resetBtn = document.getElementById('ds-reset');

  const controles = [
    { id: 'ds-color-primario', prop: '--color-primario', derivados: generarDerivadosPrimario },
    { id: 'ds-color-secundario', prop: '--color-secundario', derivados: generarDerivadosSecundario },
    { id: 'ds-color-fondo', prop: '--color-fondo' },
    { id: 'ds-color-texto', prop: '--color-texto' },
  ];

  toggle.addEventListener('click', () => {
    panel.classList.toggle('abierto');
    const abierto = panel.classList.contains('abierto');
    toggle.setAttribute('aria-expanded', abierto);
  });

  controles.forEach(ctrl => {
    const input = document.getElementById(ctrl.id);
    if (!input) return;

    input.addEventListener('input', (e) => {
      document.documentElement.style.setProperty(ctrl.prop, e.target.value);
      if (ctrl.derivados) ctrl.derivados(e.target.value);
    });
  });

  const espaciadoInput = document.getElementById('ds-espaciado');
  const espaciadoValor = document.getElementById('ds-espaciado-valor');
  if (espaciadoInput) {
    espaciadoInput.addEventListener('input', (e) => {
      const val = e.target.value;
      espaciadoValor.textContent = val + 'rem';
      document.documentElement.style.setProperty('--espaciado', val + 'rem');
      document.documentElement.style.setProperty('--espaciado-sm', (val * 0.5) + 'rem');
      document.documentElement.style.setProperty('--espaciado-md', (val * 1.5) + 'rem');
      document.documentElement.style.setProperty('--espaciado-lg', (val * 2) + 'rem');
      document.documentElement.style.setProperty('--espaciado-xl', (val * 3) + 'rem');
    });
  }

  const radioInput = document.getElementById('ds-borde-radio');
  const radioValor = document.getElementById('ds-radio-valor');
  if (radioInput) {
    radioInput.addEventListener('input', (e) => {
      const val = e.target.value;
      radioValor.textContent = val + 'rem';
      document.documentElement.style.setProperty('--borde-radio', val + 'rem');
      document.documentElement.style.setProperty('--borde-radio-sm', (val * 0.75) + 'rem');
      document.documentElement.style.setProperty('--borde-radio-md', (val * 1.5) + 'rem');
      document.documentElement.style.setProperty('--borde-radio-lg', (val * 2) + 'rem');
      document.documentElement.style.setProperty('--borde-radio-xl', (val * 3) + 'rem');
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.documentElement.removeAttribute('style');
      document.getElementById('ds-color-primario').value = '#6c3ce0';
      document.getElementById('ds-color-secundario').value = '#14b8a6';
      document.getElementById('ds-color-fondo').value = '#fafafa';
      document.getElementById('ds-color-texto').value = '#1f2937';
      if (espaciadoInput) { espaciadoInput.value = '1'; espaciadoValor.textContent = '1rem'; }
      if (radioInput) { radioInput.value = '0.5'; radioValor.textContent = '0.5rem'; }
    });
  }
}

function generarDerivadosPrimario(hex) {
  const hsl = hexToHSL(hex);
  const hover = hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - 8));
  const light = hslToHex(hsl.h, Math.min(100, hsl.s - 10), Math.min(97, hsl.l + 35));
  document.documentElement.style.setProperty('--color-primario-hover', hover);
  document.documentElement.style.setProperty('--color-primario-light', light);
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  document.documentElement.style.setProperty('--sombra-primaria', `0 8px 24px rgba(${r},${g},${b},0.3)`);
}

function generarDerivadosSecundario(hex) {
  const hsl = hexToHSL(hex);
  const hover = hslToHex(hsl.h, hsl.s, Math.max(0, hsl.l - 8));
  const light = hslToHex(hsl.h, Math.min(100, hsl.s - 10), Math.min(97, hsl.l + 35));
  document.documentElement.style.setProperty('--color-secundario-hover', hover);
  document.documentElement.style.setProperty('--color-secundario-light', light);
}

function hexToHSL(hex) {
  let r = parseInt(hex.slice(1,3),16)/255;
  let g = parseInt(hex.slice(3,5),16)/255;
  let b = parseInt(hex.slice(5,7),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b);
  let h, s, l = (max+min)/2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d/(2-max-min) : d/(max+min);
    switch(max) {
      case r: h = ((g-b)/d + (g<b?6:0))/6; break;
      case g: h = ((b-r)/d+2)/6; break;
      case b: h = ((r-g)/d+4)/6; break;
    }
  }
  return { h: Math.round(h*360), s: Math.round(s*100), l: Math.round(l*100) };
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1-l);
  const f = n => { const k = (n + h/30) % 12; return l - a * Math.max(Math.min(k-3, 9-k, 1), -1); };
  const toHex = x => Math.round(x*255).toString(16).padStart(2,'0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function initFormValidation() {
  const form = document.getElementById('formulario-contacto');
  if (!form) return;

  const campos = {
    nombre: {
      input: document.getElementById('campo-nombre'),
      error: document.getElementById('error-nombre'),
      validar: (val) => {
        if (!val.trim()) return 'El nombre es obligatorio';
        if (val.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres';
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(val)) return 'Solo se permiten letras';
        return '';
      }
    },
    email: {
      input: document.getElementById('campo-email'),
      error: document.getElementById('error-email'),
      validar: (val) => {
        if (!val.trim()) return 'El email es obligatorio';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Ingresa un email valido';
        return '';
      }
    }
  };

  Object.values(campos).forEach(campo => {
    let tocado = false;

    campo.input.addEventListener('blur', () => {
      tocado = true;
      validarCampo(campo);
    });

    campo.input.addEventListener('input', () => {
      if (tocado) validarCampo(campo);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valido = true;

    Object.values(campos).forEach(campo => {
      if (!validarCampo(campo)) valido = false;
    });

    if (valido) {
      const msgExito = document.getElementById('mensaje-exito');
      msgExito.classList.add('visible');
      form.reset();
      Object.values(campos).forEach(campo => {
        campo.input.classList.remove('input-valido', 'input-error');
        campo.error.classList.remove('visible');
        campo.error.textContent = '';
      });
      setTimeout(() => msgExito.classList.remove('visible'), 4000);
    }
  });
}

function validarCampo(campo) {
  const mensaje = campo.validar(campo.input.value);
  if (mensaje) {
    campo.input.classList.add('input-error');
    campo.input.classList.remove('input-valido');
    campo.error.textContent = mensaje;
    campo.error.classList.add('visible');
    campo.input.setAttribute('aria-invalid', 'true');
    return false;
  } else {
    campo.input.classList.remove('input-error');
    campo.input.classList.add('input-valido');
    campo.error.textContent = '';
    campo.error.classList.remove('visible');
    campo.input.setAttribute('aria-invalid', 'false');
    return true;
  }
}

function initScrollAnimations() {
  const elementos = document.querySelectorAll('.animar-entrada');
  if (!elementos.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  elementos.forEach(el => observer.observe(el));
}
