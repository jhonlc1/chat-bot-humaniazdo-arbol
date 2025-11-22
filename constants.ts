import { TreeNode } from './types';

// A sample binary tree for "Software Project Advisor"
export const INITIAL_TREE: TreeNode = {
  id: 'root',
  text: '¡Hola! Soy ArboBot. Para ayudarte mejor, necesito entender tu objetivo. ¿Estás buscando iniciar un nuevo proyecto de desarrollo o necesitas solucionar un problema existente?',
  shortLabel: 'Inicio',
  left: {
    id: 'new-project',
    text: 'Excelente, un nuevo comienzo. ¿Te interesa más el desarrollo de aplicaciones Web o Móviles?',
    shortLabel: 'Nuevo Proyecto',
    left: {
      id: 'web-dev',
      text: 'El mundo web es vasto. ¿Prefieres enfocarte en la interfaz visual (Frontend) o en la lógica del servidor (Backend)?',
      shortLabel: 'Web',
      left: {
        id: 'frontend',
        text: 'El Frontend es arte y código. ¿Prefieres un framework estructurado como Angular o una librería flexible como React?',
        shortLabel: 'Frontend',
        left: {
          id: 'angular',
          text: 'Angular es una opción robusta para empresas. Te recomiendo usar TypeScript estrictamente y estudiar RxJS.',
          shortLabel: 'Angular',
          isLeaf: true
        },
        right: {
          id: 'react',
          text: 'React es extremadamente popular y versátil. Te sugiero comenzar con Vite y Tailwind CSS para una gran experiencia.',
          shortLabel: 'React',
          isLeaf: true
        }
      },
      right: {
        id: 'backend',
        text: 'El motor de la aplicación. ¿Prefieres la velocidad de desarrollo de Node.js o la robustez de Python/Django?',
        shortLabel: 'Backend',
        left: {
          id: 'nodejs',
          text: 'Node.js es excelente para I/O intensivo. Express o NestJS son tus mejores aliados aquí.',
          shortLabel: 'Node.js',
          isLeaf: true
        },
        right: {
          id: 'python',
          text: 'Python es ideal si planeas integrar IA o análisis de datos en el futuro. Django o FastAPI son excelentes.',
          shortLabel: 'Python',
          isLeaf: true
        }
      }
    },
    right: {
      id: 'mobile-dev',
      text: 'Móvil es el futuro. ¿Quieres desarrollo nativo (Swift/Kotlin) o multiplataforma (Flutter/React Native)?',
      shortLabel: 'Móvil',
      left: {
        id: 'native',
        text: 'Nativo ofrece el mejor rendimiento. Si tienes recursos, ve por Swift para iOS y Kotlin para Android.',
        shortLabel: 'Nativo',
        isLeaf: true
      },
      right: {
        id: 'cross-platform',
        text: 'Multiplataforma ahorra tiempo. Flutter es excelente para UI consistente, React Native si vienes de la web.',
        shortLabel: 'Multiplat.',
        isLeaf: true
      }
    }
  },
  right: {
    id: 'debugging',
    text: 'Entiendo, vamos a arreglar eso. ¿Es un problema de rendimiento o un error funcional (crash/bug)?',
    shortLabel: 'Debugging',
    left: {
      id: 'performance',
      text: 'Los problemas de rendimiento son sutiles. ¿Es lentitud en la base de datos o en el renderizado del cliente?',
      shortLabel: 'Rendimiento',
      left: {
        id: 'db-perf',
        text: 'Revisa tus índices y consultas lentas. A veces un simple EXPLAIN ANALYZE salva el día.',
        shortLabel: 'Base de Datos',
        isLeaf: true
      },
      right: {
        id: 'client-perf',
        text: 'Usa el Profiler de tu navegador. Busca re-renders innecesarios o imágenes pesadas.',
        shortLabel: 'Cliente',
        isLeaf: true
      }
    },
    right: {
      id: 'bug-fix',
      text: 'Cazar bugs es nuestro trabajo. ¿El error es reproducible consistentemente o es intermitente?',
      shortLabel: 'Bug/Error',
      left: {
        id: 'reproducible',
        text: 'Si es reproducible, aísla el componente y crea un caso de prueba mínimo. La solución aparecerá pronto.',
        shortLabel: 'Consistente',
        isLeaf: true
      },
      right: {
        id: 'intermittent',
        text: 'Los errores intermitentes son difíciles (Race conditions?). Añade logs detallados y revisa la concurrencia.',
        shortLabel: 'Intermitente',
        isLeaf: true
      }
    }
  }
};
