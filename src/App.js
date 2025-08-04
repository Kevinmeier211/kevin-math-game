import React, { useState, useEffect } from 'react';
import { evaluate } from 'mathjs';
import './App.css';

function App() {
  const [numbers, setNumbers] = useState([]);
  const [target, setTarget] = useState(0);
  const [expressionParts, setExpressionParts] = useState([]);
  const [solution, setSolution] = useState('');
  const numCount = 4;
  const maxValue = 20;

  useEffect(() => {
    generatePuzzle();
  }, []);

  const generatePuzzle = () => {
    const newNumbers = Array.from({ length: numCount }, () => Math.floor(Math.random() * maxValue) + 1);
    const results = getPossibleResults(newNumbers);
    if (results.length > 0) {
      const newTarget = results[Math.floor(Math.random() * results.length)];
      setNumbers(newNumbers);
      setTarget(newTarget);
      setSolution(findSolution(newNumbers, newTarget));
      setExpressionParts([]);
    } else {
      generatePuzzle();
    }
  };

const getPossibleResults = (nums) => {
  const results = new Set();
  const perms = permutations(nums);
  const ops = ['+', '-', '*', '/'];
  for (let perm of perms) {
    for (let op1 of ops) {
      for (let op2 of ops) {
        for (let op3 of ops) {
          const exp = `${perm[0]}${op1}${perm[1]}${op2}${perm[2]}${op3}${perm[3]}`;
          try {
            const result = evaluate(exp);
            if (Number.isInteger(result) && result >= 0 && result <= 25) results.add(result);
          } catch {}
        }
      }
    }
  }
  return [...results];
};

  const permutations = (items) => {
    if (items.length === 1) return [items];
    const perms = [];
    for (let i = 0; i < items.length; i++) {
      const rest = [...items.slice(0, i), ...items.slice(i + 1)];
      for (let sub of permutations(rest)) {
        perms.push([items[i], ...sub]);
      }
    }
    return perms;
  };

  const findSolution = (nums, target) => {
    // Placeholder: Expand to find actual expression
    return 'Try (1 + 2) * (3 + 4)';
  };

  const addToExpression = (part) => {
    setExpressionParts([...expressionParts, part]);
  };

  const handleDrag = (e, index) => {
    e.dataTransfer.setData('index', index);
  };

  const handleDrop = (e, newIndex) => {
    const oldIndex = parseInt(e.dataTransfer.getData('index'));
    const newParts = [...expressionParts];
    const [moved] = newParts.splice(oldIndex, 1);
    newParts.splice(newIndex, 0, moved);
    setExpressionParts(newParts);
  };

  const allowDrop = (e) => e.preventDefault();

  const submitExpression = () => {
    const exp = expressionParts.join('');
    try {
      const result = evaluate(exp);
      if (result === target && usesAllNumbers()) {
        alert('Correct!');
        generatePuzzle();
      } else {
        alert('Wrong. Try again.');
      }
    } catch {
      alert('Invalid expression.');
    }
  };

  const usesAllNumbers = () => {
    const used = expressionParts.filter(p => !isNaN(p)).map(Number);
    used.sort();
    numbers.sort();
    return used.join() === numbers.join();
  };

  const giveUp = () => {
    alert(`Possible! Hint: ${solution}`);
    generatePuzzle();
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h1>Math Game</h1>
      <h2>Target: {target}</h2>
      <div>
        {numbers.map((n, i) => (
          <button key={i} onClick={() => addToExpression(n)} style={{ margin: '5px', padding: '10px' }}>{n}</button>
        ))}
      </div>
      <div>
        {['+', '-', '*', '/', '(', ')'].map((op, i) => (
          <button key={i} onClick={() => addToExpression(op)} style={{ margin: '5px', padding: '10px' }}>{op}</button>
        ))}
      </div>
      <h3>Expression:</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
        {expressionParts.map((part, i) => (
          <div
            key={i}
            draggable
            onDragStart={(e) => handleDrag(e, i)}
            onDrop={(e) => handleDrop(e, i)}
            onDragOver={allowDrop}
            style={{ padding: '5px', border: '1px solid', cursor: 'move' }}
          >
            {part}
          </div>
        ))}
      </div>
      <button onClick={submitExpression} style={{ margin: '10px' }}>Submit</button>
      <button onClick={() => setExpressionParts(expressionParts.slice(0, -1))} style={{ margin: '10px' }}>Back</button>
      <button onClick={giveUp} style={{ margin: '10px' }}>Give Up</button>
      <button onClick={generatePuzzle} style={{ margin: '10px' }}>New Puzzle</button>
    </div>
  );
}

export default App;