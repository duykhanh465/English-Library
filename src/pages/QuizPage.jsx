import { useState } from 'react';
import api from '../api/client.js';

export default function QuizPage() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function startQuiz() {
    setLoading(true);
    setError('');
    setResult(null);
    setAnswers({});

    try {
      const response = await api.get('/words/quiz/questions', {
        params: {
          count: 5,
        },
      });
      setQuestions(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Khong tao duoc quiz.');
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }

  function chooseAnswer(questionId, selected) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: selected,
    }));
  }

  async function submitQuiz() {
    const payload = questions.map((item) => ({
      id: item.id,
      selected: answers[item.id] || '',
    }));

    try {
      const response = await api.post('/words/quiz/check', {
        answers: payload,
      });
      setResult(response.data);
    } catch {
      setError('Khong cham diem duoc bai quiz.');
    }
  }

  return (
    <div className="card border-0 shadow-sm page-enter">
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h1 className="h4 m-0">Quiz trac nghiem</h1>
          <button className="btn btn-primary" onClick={startQuiz}>
            Tao quiz moi
          </button>
        </div>

        {loading ? <p className="text-muted">Dang tao quiz...</p> : null}
        {error ? <div className="alert alert-danger py-2">{error}</div> : null}

        {questions.map((question, index) => (
          <article key={question.id} className="border rounded p-3 mb-3">
            <h2 className="h6 mb-3">
              Cau {index + 1}: Nghia dung cua "{question.term}" la gi?
            </h2>

            <div className="d-grid gap-2">
              {question.options.map((option) => (
                <label key={option} className="form-check border rounded p-2 quiz-option">
                  <input
                    className="form-check-input me-2"
                    type="radio"
                    name={question.id}
                    checked={answers[question.id] === option}
                    onChange={() => chooseAnswer(question.id, option)}
                  />
                  <span className="form-check-label">{option}</span>
                </label>
              ))}
            </div>
          </article>
        ))}

        {questions.length ? (
          <button className="btn btn-success" onClick={submitQuiz}>
            Nop bai
          </button>
        ) : null}

        {result ? (
          <div className="alert alert-info mt-3 mb-0">
            Diem: {result.score}/{result.total}
          </div>
        ) : null}
      </div>
    </div>
  );
}
