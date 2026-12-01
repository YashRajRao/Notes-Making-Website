// // ; 
// // import { useCallback, useRef, useEffect } from 'react';

// // export const useConceptNavigation = (activeConceptId) => {
// //   const conceptRefs = useRef(new Map());

// //   // Register a concept element
// //   const registerConcept = useCallback((conceptId, element) => {
// //     if (element) {
// //       conceptRefs.current.set(conceptId, element);
// //     } else {
// //       conceptRefs.current.delete(conceptId);
// //     }
// //   }, []);

// //   // Scroll to a concept
// //   const scrollToConcept = useCallback((conceptId, behavior = 'smooth') => {
// //     const element = conceptRefs.current.get(conceptId);
    
// //     if (element) {
// //       const isMobile = window.innerWidth < 640;
// //       const offset = isMobile ? 80 : 120;
      
// //       const elementPosition = element.getBoundingClientRect().top;
// //       const offsetPosition = elementPosition + window.pageYOffset - offset;

// //       window.scrollTo({
// //         top: offsetPosition,
// //         behavior: behavior,
// //       });

// //       // Flash highlight effect
// //       element.classList.add('highlight-flash');
// //       setTimeout(() => {
// //         element.classList.remove('highlight-flash');
// //       }, 2000);
// //     }
// //   }, []);

// //   // Auto-scroll to active concept
// //   useEffect(() => {
// //     if (activeConceptId) {
// //       const timer = setTimeout(() => {
// //         scrollToConcept(activeConceptId);
// //       }, 150);

// //       return () => clearTimeout(timer);
// //     }
// //   }, [activeConceptId, scrollToConcept]);

// //   return {
// //     registerConcept,
// //     scrollToConcept,
// //   };
// // }; 
// import { useCallback, useRef, useEffect } from 'react';

// export const useConceptNavigation = (activeConceptId) => {
//   const conceptRefs = useRef(new Map());

//   // Register a concept element
//   const registerConcept = useCallback((conceptId, element) => {
//     if (element) {
//       conceptRefs.current.set(conceptId, element);
//     } else {
//       conceptRefs.current.delete(conceptId);
//     }
//   }, []);

//   // Scroll to a concept with highlight
//   const scrollToConcept = useCallback((conceptId, behavior = 'smooth') => {
//     const element = conceptRefs.current.get(conceptId);
    
//     if (element) {
//       // Calculate offset for better visibility
//       const isMobile = window.innerWidth < 640;
//       const offset = isMobile ? 80 : 120;
      
//       const elementPosition = element.getBoundingClientRect().top;
//       const offsetPosition = elementPosition + window.pageYOffset - offset;

//       // Smooth scroll
//       window.scrollTo({
//         top: offsetPosition,
//         behavior: behavior,
//       });

//       // Add highlight animation
//       element.classList.add('concept-highlight');
//       setTimeout(() => {
//         element.classList.remove('concept-highlight');
//       }, 2000);
//     } else {
//       console.warn(`[useConceptNavigation] Element not found for concept: ${conceptId}`);
//     }
//   }, []);

//   // Auto-scroll when active concept changes
//   useEffect(() => {
//     if (activeConceptId) {
//       const timer = setTimeout(() => {
//         scrollToConcept(activeConceptId);
//       }, 150);

//       return () => clearTimeout(timer);
//     }
//   }, [activeConceptId, scrollToConcept]);

//   return {
//     registerConcept,
//     scrollToConcept,
//   };
// }; 
import { useCallback, useRef, useEffect } from 'react';

export const useConceptNavigation = (activeConceptId) => {
  const conceptRefs = useRef(new Map());

  // Register a concept element
  const registerConcept = useCallback((conceptId, element) => {
    if (element) {
      conceptRefs.current.set(conceptId, element);
    } else {
      conceptRefs.current.delete(conceptId);
    }
  }, []);

  // Scroll to a concept
  const scrollToConcept = useCallback((conceptId, behavior = 'smooth') => {
    const element = conceptRefs.current.get(conceptId);
    
    if (element) {
      const isMobile = window.innerWidth < 640;
      const offset = isMobile ? 80 : 120;
      
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: behavior,
      });

      // Flash highlight effect
      element.classList.add('highlight-flash');
      setTimeout(() => {
        element.classList.remove('highlight-flash');
      }, 2000);
      return true;
    }
    return false;
  }, []);

  // Auto-scroll to active concept
  useEffect(() => {
    if (activeConceptId) {
      const timer = setTimeout(() => {
        scrollToConcept(activeConceptId);
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [activeConceptId, scrollToConcept]);

  return {
    registerConcept,
    scrollToConcept,
  };
};