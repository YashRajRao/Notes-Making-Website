import { useState, useRef, useEffect } from 'react';
import {
  FiEdit2,
  FiTrash2,
  FiStar,
  FiArchive,
  FiChevronRight,
  FiBook,
  FiCheckCircle,
  FiClock,
  FiCode,
  FiCpu,
  FiDatabase,
  FiGlobe,
  FiLayers,
  FiMusic,
  FiPenTool,
  FiTrendingUp,
  FiZap,
  FiActivity,
  FiAperture,
  FiBox,
  FiCloud,
  FiCommand,
  FiCompass,
  FiHeart,
  FiTarget,
  FiAward,
  FiCalendar,
  FiFileText,
  FiMoreVertical,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const iconMap = {
  FiBook,
  FiCode,
  FiCpu,
  FiDatabase,
  FiGlobe,
  FiLayers,
  FiMusic,
  FiPenTool,
  FiTrendingUp,
  FiZap,
  FiActivity,
  FiAperture,
  FiBox,
  FiCloud,
  FiCommand,
  FiCompass,
  FiHeart,
  FiTarget,
  FiAward,
};

const getIconComponent = (iconName) => iconMap[iconName] || FiBook;

const formatDateTime = (timestamp) => {
  if (!timestamp) return { date: 'N/A', time: '' };

  try {
    const date =
      typeof timestamp?.toDate === 'function'
        ? timestamp.toDate()
        : typeof timestamp?.seconds === 'number'
        ? new Date(timestamp.seconds * 1000)
        : new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return { date: 'N/A', time: '' };
    }

    return {
      date: date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    };
  } catch (error) {
    console.error('Error formatting date:', error);
    return { date: 'N/A', time: '' };
  }
};

const SubjectCard = ({
  subject,
  onEdit,
  onDelete,
  onToggleFavorite,
  onToggleArchive,
  onClick,
  viewMode = 'grid',
  disabled = false,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setShowMobileMenu(false);
      }
    };

    if (showMobileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showMobileMenu]);

  const totalTopics = subject.statistics?.totalTopics || 0;
  const completedTopics = subject.statistics?.completedTopics || 0;
  const totalConcepts = subject.statistics?.totalConcepts || 0;

  const completionPercentage =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const getProgressColor = () => {
    if (completionPercentage >= 75) return 'bg-emerald-500';
    if (completionPercentage >= 50) return 'bg-slate-800';
    if (completionPercentage >= 25) return 'bg-amber-500';
    return 'bg-slate-400';
  };

  const getProgressBadgeColor = () => {
    if (completionPercentage >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    if (completionPercentage >= 50) return 'bg-slate-100 text-slate-800 border-slate-200/80';
    if (completionPercentage >= 25) return 'bg-amber-50 text-amber-700 border-amber-200/80';
    return 'bg-white/95 text-slate-600 border-slate-200/80';
  };

  const IconComponent = getIconComponent(subject.icon);
  const { date: createdDate, time: createdTime } = formatDateTime(subject.createdAt);
  const hasThumbnail = subject.thumbnailUrl && !imageError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      whileHover={{ y: disabled ? 0 : -2, transition: { duration: 0.18 } }}
      className={`group bg-white rounded-xl border border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden ${
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      } ${viewMode === 'list' ? 'flex flex-col sm:flex-row' : ''}`}
      onMouseEnter={() => !disabled && setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onClick={() => !disabled && onClick()}
    >
      {viewMode === 'grid' && (
        <div
          className="h-1 w-full"
          style={{ backgroundColor: subject.color || '#0F172A' }}
        />
      )}

      {viewMode === 'grid' && (
        <div className="relative h-28 sm:h-32 bg-slate-50 overflow-hidden border-b border-slate-100">
          {hasThumbnail ? (
            <img
              src={subject.thumbnailUrl}
              alt={subject.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              onError={() => setImageError(true)}
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${subject.color || '#0F172A'}0D, ${subject.color || '#0F172A'}1F)`,
              }}
            >
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center">
                <IconComponent
                  size={22}
                  style={{ color: subject.color || '#0F172A' }}
                  strokeWidth={1.8}
                />
              </div>
            </div>
          )}

          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
            {subject.isFavorite && (
              <div className="w-6 h-6 bg-white/95 border border-slate-200/80 rounded-md shadow-2xs flex items-center justify-center">
                <FiStar className="text-amber-500 fill-current" size={12} />
              </div>
            )}
            {subject.isArchived && (
              <span className="px-2 py-0.5 bg-slate-900/85 text-white text-[11px] font-medium rounded-md">
                Archived
              </span>
            )}
          </div>

          <div className="absolute top-2.5 right-2.5">
            <span
              className={`px-2 py-0.5 text-[11px] font-semibold tabular-nums rounded-md border shadow-2xs ${getProgressBadgeColor()}`}
            >
              {completionPercentage}%
            </span>
          </div>
        </div>
      )}

      <div className={`p-4 sm:p-5 ${viewMode === 'list' ? 'flex-1' : ''}`}>
        <div className="flex items-start justify-between mb-3.5 gap-2.5">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {viewMode === 'list' && (
              <div className="relative flex-shrink-0">
                {hasThumbnail ? (
                  <img
                    src={subject.thumbnailUrl}
                    alt={subject.title}
                    className="w-11 h-11 rounded-lg object-cover border border-slate-200"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center border border-slate-200/80"
                    style={{
                      backgroundColor: `${subject.color || '#0F172A'}14`,
                    }}
                  >
                    <IconComponent
                      style={{ color: subject.color || '#0F172A' }}
                      size={20}
                      strokeWidth={1.8}
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: subject.color || '#0F172A' }}
                />
                <h3 className="text-[15px] sm:text-base font-semibold text-slate-900 tracking-tight truncate">
                  {subject.title}
                </h3>
                {viewMode === 'list' && subject.isFavorite && (
                  <FiStar className="text-amber-500 fill-current flex-shrink-0" size={13} />
                )}
              </div>
              {subject.description && (
                <p className="text-slate-500 text-xs sm:text-[13px] mt-1 line-clamp-2 leading-relaxed">
                  {subject.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
            <div className="relative lg:hidden" ref={mobileMenuRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMobileMenu(!showMobileMenu);
                }}
                disabled={disabled}
                className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors disabled:opacity-50 ${
                  showMobileMenu
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Actions"
              >
                <FiMoreVertical size={15} />
              </button>

              <AnimatePresence>
                {showMobileMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-1.5 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-50 min-w-[168px] py-1"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(subject.id, subject.isFavorite);
                        setShowMobileMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <FiStar
                        className={subject.isFavorite ? 'text-amber-500 fill-current' : 'text-slate-400'}
                        size={14}
                      />
                      <span>{subject.isFavorite ? 'Remove favorite' : 'Favorite'}</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(subject);
                        setShowMobileMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <FiEdit2 size={14} className="text-slate-400" />
                      <span>Edit subject</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleArchive(subject.id, subject.isArchived);
                        setShowMobileMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <FiArchive size={14} className="text-slate-400" />
                      <span>{subject.isArchived ? 'Unarchive' : 'Archive'}</span>
                    </button>

                    <div className="my-1 border-t border-slate-100" />

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          window.confirm(
                            `Delete "${subject.title}" and all its contents?\n\nThis action cannot be undone. Verified uploaded files require configured secure cleanup; unverified files block deletion. External links cannot be deleted by this app.`
                          )
                        ) {
                          onDelete(subject.id);
                        }
                        setShowMobileMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <FiTrash2 size={14} />
                      <span>Delete subject</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {showActions && !disabled && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="hidden lg:flex items-center gap-0.5 flex-shrink-0"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(subject.id, subject.isFavorite);
                    }}
                    className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors ${
                      subject.isFavorite
                        ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                    title={subject.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <FiStar className={subject.isFavorite ? 'fill-current' : ''} size={14} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(subject);
                    }}
                    className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-100 rounded-md transition-colors hover:text-slate-900"
                    title="Edit"
                  >
                    <FiEdit2 size={14} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleArchive(subject.id, subject.isArchived);
                    }}
                    className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-100 rounded-md transition-colors hover:text-slate-900"
                    title={subject.isArchived ? 'Unarchive' : 'Archive'}
                  >
                    <FiArchive size={14} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        window.confirm(
                          `Delete "${subject.title}" and all its contents?\n\nThis action cannot be undone. Verified uploaded files require configured secure cleanup; unverified files block deletion. External links cannot be deleted by this app.`
                        )
                      ) {
                        onDelete(subject.id);
                      }
                    }}
                    className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-slate-200/70 bg-slate-50/80 rounded-lg border border-slate-200/70 py-2 mb-3.5">
          <div className="text-center px-2">
            <div className="flex items-center justify-center gap-1 text-sm sm:text-base font-semibold text-slate-900 tabular-nums">
              <FiBook className="text-slate-400" size={12} />
              <span>{totalTopics}</span>
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Topics</div>
          </div>

          <div className="text-center px-2">
            <div className="flex items-center justify-center gap-1 text-sm sm:text-base font-semibold text-slate-900 tabular-nums">
              <FiFileText className="text-slate-400" size={12} />
              <span>{totalConcepts}</span>
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Concepts</div>
          </div>

          <div className="text-center px-2">
            <div className="flex items-center justify-center gap-1 text-sm sm:text-base font-semibold text-slate-900 tabular-nums">
              <FiCheckCircle className="text-emerald-600" size={12} />
              <span>{completedTopics}</span>
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Done</div>
          </div>
        </div>

        {totalTopics > 0 && (
          <div className="space-y-1.5 mb-3.5">
            <div className="flex justify-between text-[11px] text-slate-500 font-medium">
              <span>Completion</span>
              <span className="text-slate-700 tabular-nums">
                {completedTopics}/{totalTopics} ({completionPercentage}%)
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPercentage}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`${getProgressColor()} h-full rounded-full`}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-400">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-flex items-center gap-1">
              <FiCalendar size={12} />
              <span>{createdDate}</span>
            </span>
            {createdTime && (
              <span className="hidden sm:inline-flex items-center gap-1 text-slate-400">
                <FiClock size={11} />
                <span>{createdTime}</span>
              </span>
            )}
          </div>
          <div className="inline-flex items-center gap-1 text-xs text-slate-700 font-medium group-hover:text-slate-900 transition-colors">
            <span>Open</span>
            <FiChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SubjectCard;
