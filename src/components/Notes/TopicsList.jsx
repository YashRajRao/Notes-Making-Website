
import { useState, useMemo } from 'react';
import { FiPlus, FiLoader } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useTopics } from '../../hooks/useTopics';
import { useConcepts } from '../../hooks/useConcepts';
import TopicCard from './TopicCard';
import TopicForm from './TopicForm';
import TopicSearch from './TopicSearch';
import ConceptForm from './ConceptForm';
import ConceptViewer from './ConceptViewer';

const TopicsList = ({ subjectId }) => {
  const { topics, loading: topicsLoading, addTopic, updateTopic, deleteTopic } = useTopics(subjectId);
  const { 
    addConcept, 
    updateConcept, 
    deleteConcept 
  } = useConcepts(null, null);

  const [showTopicForm, setShowTopicForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [showConceptForm, setShowConceptForm] = useState(false);
  const [editingConcept, setEditingConcept] = useState(null);
  const [conceptParent, setConceptParent] = useState(null);
  const [viewingConcept, setViewingConcept] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // TOPIC SEARCH - Filter topics by title and description
  const filteredTopics = useMemo(() => {
    if (!searchTerm.trim()) return topics;

    const search = searchTerm.toLowerCase();
    return topics.filter(topic => 
      topic.title.toLowerCase().includes(search) ||
      (topic.description && topic.description.toLowerCase().includes(search))
    );
  }, [topics, searchTerm]);

  const handleAddTopic = () => {
    setEditingTopic(null);
    setShowTopicForm(true);
  };

  const handleEditTopic = (topic) => {
    setEditingTopic(topic);
    setShowTopicForm(true);
  };

  const handleSubmitTopic = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingTopic) {
        await updateTopic(editingTopic.id, formData);
      } else {
        await addTopic(formData);
      }
      setShowTopicForm(false);
      setEditingTopic(null);
    } catch (error) {
      console.error('Error saving topic:', error);
      alert('Failed to save topic');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTopic = async (topicId) => {
    try {
      await deleteTopic(topicId);
    } catch (error) {
      console.error('Error deleting topic:', error);
      alert('Failed to delete topic');
    }
  };

  const handleUpdateStatus = async (topicId, status) => {
    try {
      await updateTopic(topicId, { status });
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const handleAddConcept = (topicId, level = 2) => {
    setConceptParent({ id: topicId, type: 'topic', level });
    setEditingConcept(null);
    setShowConceptForm(true);
  };

  const handleAddNestedConcept = (parentConceptId, level) => {
    setConceptParent({ id: parentConceptId, type: 'concept', level });
    setEditingConcept(null);
    setShowConceptForm(true);
  };

  const handleEditConcept = (concept) => {
    setEditingConcept(concept);
    setConceptParent({ 
      id: concept.parentId, 
      type: concept.parentType,
      level: concept.level 
    });
    setShowConceptForm(true);
  };

  const handleSubmitConcept = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingConcept) {
        await updateConcept(editingConcept.id, formData);
      } else {
        await addConcept({
          ...formData,
          parentId: conceptParent.id,
          parentType: conceptParent.type,
          level: conceptParent.level,
        });
      }
      setShowConceptForm(false);
      setEditingConcept(null);
      setConceptParent(null);
    } catch (error) {
      console.error('Error saving concept:', error);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConcept = async (conceptId) => {
    try {
      await deleteConcept(conceptId);
    } catch (error) {
      console.error('Error deleting concept:', error);
      alert('Failed to delete concept');
    }
  };

  const handleViewConcept = (concept) => {
    setViewingConcept(concept);
  };

  if (topicsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <FiLoader className="animate-spin text-gray-900 mx-auto mb-4" size={48} />
          <p className="text-gray-600 font-medium text-sm sm:text-base">Loading topics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
      {/* Header */}
      <div className="mb-4 sm:mb-6 lg:mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">
              Topics
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 font-medium">
              {topics.length} topic{topics.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddTopic}
            type="button"
            className="w-full sm:w-auto flex items-center justify-center gap-2 
              px-4 sm:px-5 lg:px-6 py-2.5 sm:py-3 lg:py-3.5 
              bg-gray-900 text-white rounded-xl hover:bg-black transition-all 
              shadow-lg hover:shadow-xl font-bold text-xs sm:text-sm lg:text-base"
          >
            <FiPlus size={18} className="sm:w-5 sm:h-5" />
            <span>New Topic</span>
          </motion.button>
        </div>

        {/* TOPIC SEARCH BAR - Visible on ALL devices */}
        <TopicSearch
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          resultCount={filteredTopics.length}
          totalCount={topics.length}
        />
      </div>

      {/* Topics List */}
      {filteredTopics.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12 sm:py-16 lg:py-20"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-4 sm:mb-6 rounded-full bg-gray-100 flex items-center justify-center">
            <span className="text-3xl sm:text-4xl lg:text-5xl">📚</span>
          </div>
          <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-2">
            {topics.length === 0 ? 'No topics yet' : 'No topics found'}
          </h3>
          <p className="text-xs sm:text-sm lg:text-base text-gray-600 mb-4 sm:mb-6 max-w-md mx-auto px-4">
            {topics.length === 0
              ? 'Create your first topic to organize your concepts!'
              : `No topics match "${searchTerm}". Try a different search.`}
          </p>
          {topics.length === 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddTopic}
              type="button"
              className="px-5 sm:px-6 lg:px-8 py-2.5 sm:py-3 lg:py-4 
                bg-gray-900 text-white rounded-xl hover:bg-black 
                transition-all font-bold shadow-lg text-xs sm:text-sm lg:text-base"
            >
              Create Your First Topic
            </motion.button>
          )}
        </motion.div>
      ) : (
        <motion.div layout className="space-y-3 sm:space-y-4 lg:space-y-6">
          <AnimatePresence mode="popLayout">
            {filteredTopics.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onEdit={handleEditTopic}
                onDelete={handleDeleteTopic}
                onUpdateStatus={handleUpdateStatus}
                onAddConcept={handleAddConcept}
                onAddNestedConcept={handleAddNestedConcept}
                onDeleteConcept={handleDeleteConcept}
                onEditConcept={handleEditConcept}
                onViewConcept={handleViewConcept}
                disabled={isSubmitting}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Topic Form Modal */}
      <AnimatePresence>
        {showTopicForm && (
          <TopicForm
            topic={editingTopic}
            onSubmit={handleSubmitTopic}
            onClose={() => {
              setShowTopicForm(false);
              setEditingTopic(null);
            }}
            isLoading={isSubmitting}
          />
        )}
      </AnimatePresence>

      {/* Concept Form Modal */}
      <AnimatePresence>
        {showConceptForm && (
          <ConceptForm
            concept={editingConcept}
            onSubmit={handleSubmitConcept}
            onClose={() => {
              setShowConceptForm(false);
              setEditingConcept(null);
              setConceptParent(null);
            }}
            level={conceptParent?.level}
            isLoading={isSubmitting}
          />
        )}
      </AnimatePresence>

      {/* Concept Viewer Modal */}
      <AnimatePresence>
        {viewingConcept && (
          <ConceptViewer
            concept={viewingConcept}
            isOpen={!!viewingConcept}
            onClose={() => setViewingConcept(null)}
            onEdit={handleEditConcept}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default TopicsList;