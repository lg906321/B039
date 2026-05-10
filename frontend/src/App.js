import { useState } from 'react';
import './App.css';

function App() {
  const [createForm, setCreateForm] = useState({
    player_id: '',
    name: '',
    level: ''
  });
  
  const [loadPlayerId, setLoadPlayerId] = useState('');
  const [character, setCharacter] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    if (!createForm.player_id || !createForm.name || !createForm.level) {
      setError('请填写所有字段');
      return;
    }
    
    const level = parseInt(createForm.level);
    if (isNaN(level) || level < 1) {
      setError('等级必须是正整数');
      return;
    }
    
    try {
      const response = await fetch('/api/character', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          player_id: createForm.player_id,
          name: createForm.name,
          level: level
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data.error || '创建角色失败');
        return;
      }
      
      setMessage(data.message || '角色创建成功！');
      setCreateForm({ player_id: '', name: '', level: '' });
    } catch (err) {
      setError('连接服务器失败，请确保后端服务已启动');
    }
  };

  const handleLoad = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setCharacter(null);
    
    if (!loadPlayerId) {
      setError('请输入玩家ID');
      return;
    }
    
    try {
      const response = await fetch(`/api/character/${loadPlayerId}`);
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data.error || '加载角色失败');
        return;
      }
      
      setCharacter(data);
    } catch (err) {
      setError('连接服务器失败，请确保后端服务已启动');
    }
  };

  return (
    <div className="app-container">
      <h1>游戏角色系统</h1>
      
      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}
      
      <div className="sections">
        <div className="section">
          <h2>创建角色</h2>
          <form onSubmit={handleCreate} className="form">
            <div className="form-group">
              <label>玩家ID</label>
              <input
                type="text"
                name="player_id"
                value={createForm.player_id}
                onChange={handleCreateChange}
                placeholder="例如: player_001"
              />
            </div>
            
            <div className="form-group">
              <label>角色名</label>
              <input
                type="text"
                name="name"
                value={createForm.name}
                onChange={handleCreateChange}
                placeholder="例如: 勇者"
              />
            </div>
            
            <div className="form-group">
              <label>初始等级</label>
              <input
                type="number"
                name="level"
                value={createForm.level}
                onChange={handleCreateChange}
                placeholder="例如: 1"
                min="1"
              />
            </div>
            
            <button type="submit" className="btn btn-primary">
              创建角色
            </button>
          </form>
        </div>
        
        <div className="section">
          <h2>加载角色</h2>
          <form onSubmit={handleLoad} className="form">
            <div className="form-group">
              <label>玩家ID</label>
              <input
                type="text"
                value={loadPlayerId}
                onChange={(e) => setLoadPlayerId(e.target.value)}
                placeholder="输入玩家ID"
              />
            </div>
            
            <button type="submit" className="btn btn-secondary">
              加载角色
            </button>
          </form>
          
          {character && (
            <div className="character-info">
              <h3>角色信息</h3>
              <div className="attribute-grid">
                <div className="attribute">
                  <span className="label">角色名</span>
                  <span className="value">{character.name}</span>
                </div>
                <div className="attribute">
                  <span className="label">玩家ID</span>
                  <span className="value">{character.player_id}</span>
                </div>
                <div className="attribute">
                  <span className="label">等级</span>
                  <span className="value">{character.level}</span>
                </div>
                <div className="attribute">
                  <span className="label">基础攻击</span>
                  <span className="value attack">{character.base_attack}</span>
                </div>
                <div className="attribute">
                  <span className="label">基础防御</span>
                  <span className="value defense">{character.base_defense}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
