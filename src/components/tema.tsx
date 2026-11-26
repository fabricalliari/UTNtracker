'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { usarMapa } from '../store/usar-mapa';

export type Tema = 'claro' | 'oscuro';

export const ESTILOS = {
  campus: { nombre: 'Campus', acento: '#007e72' },
  blocks: { nombre: 'Valle de bloques', acento: '#598a2a' },
  eclipse: { nombre: 'Acero y ceniza', acento: '#c04750' },
  matrix: { nombre: 'Matrix', acento: '#37cf74' },
  glass: { nombre: 'Liquid Glass', acento: '#287bc5' },
  aero: { nombre: 'Frutiger Aero', acento: '#188cab' },
} as const;

type Estilo = keyof typeof ESTILOS;
type Apariencia = { tema: Tema; estilo: Estilo; acento: string };
const PREDETERMINADA: Apariencia = { tema: 'oscuro', estilo: 'campus', acento: ESTILOS.campus.acento };
const CLAVE = 'utrackern.apariencia.v1';

const ORIGENES_SYSACAD = new Set([
  'https://sysacad.frt.utn.edu.ar',
  'https://servicios.fra.utn.edu.ar',
  'https://sysacadweb.frgp.utn.edu.ar',
  'https://sysacadweb.frre.utn.edu.ar',
  'https://sysacad.frvt.utn.edu.ar',
  'https://alumnos.frro.utn.edu.ar',
]);

function esEstilo(value: unknown): value is Estilo {
  return typeof value === 'string' && Object.hasOwn(ESTILOS, value);
}

function validar(tema: unknown, estilo: unknown, acento: unknown): Apariencia | undefined {
  if (tema !== 'claro' && tema !== 'oscuro') return;
  if (!esEstilo(estilo) || typeof acento !== 'string' || !/^#[0-9a-f]{6}$/i.test(acento)) return;
  return { tema, estilo, acento };
}

interface ValorTema extends Apariencia {
  integrado: boolean;
  cambiarEstilo: (estilo: string) => void;
  cambiarAcento: (acento: string) => void;
  alternar: () => void;
}

const ContextoTema = createContext<ValorTema | null>(null);

export function ProveedorTema({ children }: { children: ReactNode }) {
  const [personal, setPersonal] = useState(PREDETERMINADA);
  const [integrada, setIntegrada] = useState<Apariencia>();
  const actual = integrada ?? personal;

  useEffect(() => {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
      const guardada = datos && validar(datos.tema, datos.estilo, datos.acento);
      if (guardada) setPersonal(guardada);
    } catch { /* El almacenamiento puede estar deshabilitado. */ }

    if (window.parent === window) return;
    function recibir(evento: MessageEvent) {
      if (evento.source !== window.parent || !ORIGENES_SYSACAD.has(evento.origin)) return;
      const datos = evento.data;
      if (datos?.version !== 1) return;
      if (datos.type === 'modern-sysacad:appearance') {
        if (datos.theme !== 'light' && datos.theme !== 'dark') return;
        const estilo = esEstilo(datos.style) ? datos.style : datos.preset;
        const apariencia = validar(datos.theme === 'dark' ? 'oscuro' : 'claro', estilo, datos.accent);
        if (!apariencia) return;
        setIntegrada(apariencia);
        window.parent.postMessage({ type: 'utntracker:ready', version: 1 }, evento.origin);
      }
      if (datos.type === 'modern-sysacad:view' && (datos.view === 'plan' || datos.view === 'electivas')) {
        usarMapa.getState().setElectivasAbiertas(datos.view === 'electivas');
      }
    }

    window.addEventListener('message', recibir);
    if (document.referrer) {
      const origen = new URL(document.referrer).origin;
      if (ORIGENES_SYSACAD.has(origen)) {
        window.parent.postMessage({ type: 'utntracker:ready', version: 1 }, origen);
      }
    }
    return () => window.removeEventListener('message', recibir);
  }, []);

  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.toggle('dark', actual.tema === 'oscuro');
    raiz.dataset.estilo = actual.estilo;
    raiz.style.setProperty('--acento-personal', actual.acento);
  }, [actual]);

  function guardar(siguiente: Apariencia) {
    setPersonal(siguiente);
    try { localStorage.setItem(CLAVE, JSON.stringify(siguiente)); }
    catch { /* El tema sigue disponible durante la sesión. */ }
  }

  const valor: ValorTema = {
    ...actual,
    integrado: integrada !== undefined,
    cambiarEstilo: (estilo) => {
      if (!integrada && esEstilo(estilo)) guardar({ ...personal, estilo, acento: ESTILOS[estilo].acento });
    },
    cambiarAcento: (acento) => {
      const siguiente = validar(personal.tema, personal.estilo, acento);
      if (!integrada && siguiente) guardar(siguiente);
    },
    alternar: () => {
      if (!integrada) guardar({ ...personal, tema: personal.tema === 'oscuro' ? 'claro' : 'oscuro' });
    },
  };

  return <ContextoTema.Provider value={valor}>{children}</ContextoTema.Provider>;
}

export function useTema(): ValorTema {
  const valor = useContext(ContextoTema);
  if (valor === null) throw new Error('useTema() se usó fuera del <ProveedorTema>');
  return valor;
}
