
import React, { useState } from 'react';
import { Exercise, Workout } from '../types';

interface WorkoutEditorProps {
  workout?: Workout;
  onSave: (workout: Workout) => void;
  onCancel: () => void;
}

const WorkoutEditor: React.FC<WorkoutEditorProps> = ({ workout, onSave, onCancel }) => {
  const [title, setTitle] = useState(workout?.title || '');
  const [description, setDescription] = useState(workout?.description || '');
  const [exercises, setExercises] = useState<Exercise[]>(workout?.exercises || [
    { id: '1', name: '', sets: '', reps: '', weight: '', rest: '', videoUrl: '' }
  ]);

  const addExercise = () => {
    setExercises([...exercises, {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      sets: '',
      reps: '',
      weight: '',
      rest: '',
      videoUrl: ''
    }]);
  };

  const removeExercise = (id: string) => {
    setExercises(exercises.filter(ex => ex.id !== id));
  };

  const updateExercise = (id: string, field: keyof Exercise, value: string) => {
    setExercises(exercises.map(ex => ex.id === id ? { ...ex, [field]: value } : ex));
  };

  const handleSave = () => {
    if (!title) return alert('Por favor, dê um nome ao treino.');
    const newWorkout: Workout = {
      id: workout?.id || Math.random().toString(36).substr(2, 9),
      title,
      description,
      exercises,
      createdAt: workout?.createdAt || Date.now()
    };
    onSave(newWorkout);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
      <h2 className="text-2xl font-bold mb-6 text-slate-800">
        {workout ? 'Editar Treino' : 'Novo Treino'}
      </h2>
      
      <div className="space-y-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Treino (ex: Treino A - Superior)</label>
          <input
            type="text"
            className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Peito e Tríceps"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Descrição / Observações</label>
          <textarea
            className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none h-20"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Dicas extras para o aluno..."
          />
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-800">Exercícios</h3>
          <button
            onClick={addExercise}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1 rounded-md text-sm font-bold transition-colors shadow-sm"
          >
            + Adicionar Exercício
          </button>
        </div>

        <div className="space-y-6">
          {exercises.map((ex, index) => (
            <div key={ex.id} className="p-5 bg-slate-50 rounded-xl border border-slate-200 relative">
              <div className="flex justify-between items-start mb-4">
                <span className="bg-slate-200 text-slate-700 text-[10px] font-black px-2 py-0.5 rounded uppercase">Exercício #{index + 1}</span>
                <button
                  onClick={() => removeExercise(ex.id)}
                  className="text-red-400 hover:text-red-600 transition-colors"
                  title="Remover Exercício"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 mb-4">
                <div className="lg:col-span-4">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Nome do Exercício</label>
                  <input
                    type="text"
                    className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={ex.name}
                    onChange={(e) => updateExercise(ex.id, 'name', e.target.value)}
                    placeholder="Ex: Supino Reto"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Séries</label>
                  <input
                    type="text"
                    className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={ex.sets}
                    onChange={(e) => updateExercise(ex.id, 'sets', e.target.value)}
                    placeholder="3"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Reps</label>
                  <input
                    type="text"
                    className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={ex.reps}
                    onChange={(e) => updateExercise(ex.id, 'reps', e.target.value)}
                    placeholder="12-15"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Carga</label>
                  <input
                    type="text"
                    className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={ex.weight}
                    onChange={(e) => updateExercise(ex.id, 'weight', e.target.value)}
                    placeholder="20kg"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Descanso</label>
                  <input
                    type="text"
                    className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    value={ex.rest}
                    onChange={(e) => updateExercise(ex.id, 'rest', e.target.value)}
                    placeholder="60s"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1 italic">Link do Vídeo no YouTube</label>
                <input
                  type="text"
                  className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={ex.videoUrl || ''}
                  onChange={(e) => updateExercise(ex.id, 'videoUrl', e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-100">
        <button
          onClick={onCancel}
          className="px-6 py-2 text-slate-600 hover:text-slate-800 font-medium"
        >
          Cancelar
        </button>
        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-lg font-bold shadow-md transition-all active:scale-95"
        >
          Salvar Treino Completo
        </button>
      </div>
    </div>
  );
};

export default WorkoutEditor;
