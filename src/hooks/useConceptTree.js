import { useMemo } from 'react';

export const useConceptTree = (concepts) => {
  const tree = useMemo(() => {
    if (!concepts || concepts.length === 0) return [];

    // Create a map for quick lookup
    const conceptMap = new Map();
    concepts.forEach(concept => {
      conceptMap.set(concept.id, { ...concept, children: [] });
    });

    // Build tree structure
    const rootConcepts = [];
    
    concepts.forEach(concept => {
      const node = conceptMap.get(concept.id);
      
      if (concept.parentType === 'topic') {
        // Top-level concept
        rootConcepts.push(node);
      } else if (concept.parentId) {
        // Nested concept
        const parent = conceptMap.get(concept.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          // Parent not found, treat as root
          rootConcepts.push(node);
        }
      }
    });

    // Sort by creation time
    const sortByTime = (a, b) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeA - timeB;
    };

    const sortTree = (nodes) => {
      nodes.sort(sortByTime);
      nodes.forEach(node => {
        if (node.children.length > 0) {
          sortTree(node.children);
        }
      });
    };

    sortTree(rootConcepts);

    return rootConcepts;
  }, [concepts]);

  // Flatten tree for search/navigation
  const flattenTree = useMemo(() => {
    const flattened = [];
    
    const traverse = (nodes, depth = 0) => {
      nodes.forEach(node => {
        flattened.push({ ...node, depth });
        if (node.children && node.children.length > 0) {
          traverse(node.children, depth + 1);
        }
      });
    };

    traverse(tree);
    return flattened;
  }, [tree]);

  // Get path to a concept (breadcrumb)
  const getConceptPath = (conceptId) => {
    const path = [];
    
    const findPath = (nodes, targetId, currentPath = []) => {
      for (const node of nodes) {
        const newPath = [...currentPath, { id: node.id, title: node.title }];
        
        if (node.id === targetId) {
          return newPath;
        }
        
        if (node.children && node.children.length > 0) {
          const found = findPath(node.children, targetId, newPath);
          if (found) return found;
        }
      }
      return null;
    };

    return findPath(tree, conceptId) || [];
  };

  // Get total count including nested
  const getTotalCount = useMemo(() => {
    const count = (nodes) => {
      return nodes.reduce((total, node) => {
        return total + 1 + (node.children ? count(node.children) : 0);
      }, 0);
    };
    return count(tree);
  }, [tree]);

  return {
    tree,
    flattenTree,
    getConceptPath,
    totalCount: getTotalCount,
  };
};