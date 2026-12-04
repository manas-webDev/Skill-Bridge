import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Trash2 } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { Loader } from '../components/common/Loader';
import { Modal } from '../components/common/Modal';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import {
  deleteAnswer,
  deleteQuestion,
  markQuestionSolved,
  postAnswer,
  subscribeToQuestionDetail,
} from '../services/doubtService';
import { formatDate } from '../utils/skillUtils';

export default function QuestionDetails() {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [posting, setPosting] = useState(false);
  const [markingSolved, setMarkingSolved] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingAnswerId, setDeletingAnswerId] = useState('');

  useEffect(() => {
    setQuestion(null);
    setAnswers([]);
    if (!questionId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    const unsub = subscribeToQuestionDetail(
      questionId,
      (q) => {
        setQuestion(q);
        setLoading(false);
        setErrorMsg('');
      },
      (list) => setAnswers(list),
      () => {
        setLoading(false);
        setErrorMsg('Could not load this question. Please refresh and try again.');
      }
    );
    return () => unsub();
  }, [questionId]);

  if (loading) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-10">
        <Loader label="Loading question..." />
      </div>
    );
  }

  if (errorMsg && !question) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl text-ink">
          Could not load question
        </h1>
        <p className="text-sm text-danger">{errorMsg}</p>
        <Link
          to="/doubts"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
        >
          Back to DoubtSolve
        </Link>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl">Question not found</h1>
        <Link
          to="/doubts"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
        >
          Back to DoubtSolve
        </Link>
      </div>
    );
  }

  const isOwner = user?.uid === question.authorId;

  const handleMarkSolved = async () => {
    if (!user) return;
    setMarkingSolved(true);
    try {
      await markQuestionSolved(question.id, user.uid);
      showToast('Question marked as solved.');
    } catch {
      showToast('Could not mark question solved.', 'error');
    } finally {
      setMarkingSolved(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      await deleteQuestion(question.id, user.uid);
      showToast('Question deleted.');
      navigate('/doubts', { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error && err.message ? err.message : 'Could not delete question.';
      showToast(msg, 'error');
      setDeleting(false);
    }
  };

  const handleDeleteAnswer = async (answerId) => {
    if (!user || !question) return;
    setDeletingAnswerId(answerId);
    try {
      await deleteAnswer(question.id, answerId, user.uid);
      showToast('Answer deleted.');
    } catch (err) {
      const msg =
        err instanceof Error && err.message ? err.message : 'Could not delete answer.';
      showToast(msg, 'error');
    } finally {
      setDeletingAnswerId('');
    }
  };

  const handlePostAnswer = async (event) => {
    event.preventDefault();
    if (!user || !profile) return;

    if (answerText.trim().length < 2) {
      showToast('Please write an answer before submitting.', 'error');
      return;
    }

    setPosting(true);
    try {
      await postAnswer({
        questionId: question.id,
        authorId: user.uid,
        authorName: profile.displayName,
        body: answerText,
      });
      setAnswerText('');
      showToast('Answer posted.');
    } catch {
      showToast('Could not post answer.', 'error');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <Link
        to="/doubts"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to DoubtSolve</span>
      </Link>

      <article className="bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line-soft pb-4">
          <div className="flex items-start gap-3">
            <Avatar name={question.authorName} size="md" />
            <div className="space-y-1.5">
              <p className="text-xs text-muted">
                {question.category} · Asked by {question.authorName} · {formatDate(question.createdAt)}
              </p>
              <h1 className="text-2xl sm:text-3xl font-[system-ui,-apple-system,sans-serif] text-ink">
                {question.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium capitalize ${
                question.status === 'solved'
                  ? 'text-accent-text'
                  : 'text-warning'
              }`}
            >
              {question.status === 'solved' && (
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Status: {question.status}</span>
            </span>

            {isOwner && question.status === 'open' && (
              <Button onClick={handleMarkSolved} disabled={markingSolved}>
                {markingSolved ? 'Saving...' : 'Mark as Solved'}
              </Button>
            )}

            {isOwner && (
              <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(true)}
                disabled={deleting}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Delete</span>
              </Button>
            )}
          </div>
        </div>

        <p className="text-sm sm:text-base font-[system-ui,-apple-system,sans-serif] text-ink whitespace-pre-line leading-relaxed max-w-[72ch]">
          {question.body}
        </p>
      </article>

      <section className="space-y-4">
        <h2 className="text-lg text-ink">
          Answers ({answers.length})
        </h2>

        {answers.length === 0 ? (
          <p className="text-sm text-muted">
            No answers yet. Share a helpful explanation below.
          </p>
        ) : (
          <div className="bg-surface border border-line rounded-xl divide-y divide-line">
            {answers.map((ans) => (
              <article key={ans.id} className="p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={ans.authorName} size="sm" />
                    <p className="text-xs text-muted">
                      {ans.authorName} · {formatDate(ans.createdAt)}
                    </p>
                  </div>
                  {user?.uid === ans.authorId && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAnswer(ans.id)}
                      disabled={deletingAnswerId === ans.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-line text-muted hover:text-danger hover:border-danger transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{deletingAnswerId === ans.id ? 'Deleting...' : 'Delete'}</span>
                    </button>
                  )}
                </div>
                <p className="text-sm font-[system-ui,-apple-system,sans-serif] text-ink whitespace-pre-line leading-relaxed max-w-[72ch]">
                  {ans.body}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <form
        onSubmit={handlePostAnswer}
        className="bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 space-y-4"
      >
        <label
          htmlFor="answer-textarea"
          className="block text-sm font-semibold text-ink"
        >
          Your Answer
        </label>
        <textarea
          id="answer-textarea"
          rows={4}
          maxLength={1500}
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder="Write a clear, practical explanation..."
          className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg bg-input text-ink border border-line placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent"
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={posting}>
            {posting ? 'Posting...' : 'Post Answer'}
          </Button>
        </div>
      </form>

      <Modal
        isOpen={showDeleteModal}
        title="Delete this question?"
        description="Are you sure you want to permanently delete this question? This action cannot be undone."
        confirmLabel="Delete Question"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
