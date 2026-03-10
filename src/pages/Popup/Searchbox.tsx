import React, { useState } from 'react';

interface SearchboxProps {
  onSearch: (query: string) => void;
  total?: number;
}

const Searchbox:React.FC<SearchboxProps> = ({ onSearch, total }) => {
  const [search, setSearch] = useState('');

  const handleSearch = () => {
    onSearch(search);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    
    <div style={{ width: '95%', margin: '0 auto 20px auto' }}>
  {/* Search box */}
  <div style={{ height: '32px', position:'relative' }}>
    <input
      type="text"
      value={search}
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        padding: '6px 60px 6px 15px',
        border: '1px solid #ccc',
        borderRadius: '20px',
        outline: 'none'
      }}
      placeholder='Search...'
      onChange={(e)=>setSearch(e.target.value)}
      onKeyDown={handleKeyDown}
      
    />

    {search && (
      <i className="fa-solid fa-times"
        onClick={()=>setSearch('')}
        style={{
          position:'absolute',
          right:'35px',
          top:'50%',
          transform:'translateY(-50%)',
          cursor:'pointer',
          color:'#999'
        }}
      />
    )}

    <i className="fa-solid fa-search"
      onClick={handleSearch}
      style={{
        position:'absolute',
        right:'10px',
        top:'50%',
        transform:'translateY(-50%)',
        cursor:'pointer',
        color:'#555'
      }}
    />
  </div>

  {/* Total count */}
  <div style={{
    fontSize:'14px',
    marginTop:'13px',
    marginLeft:'10px',
    fontWeight:'bold'
    
  }}>
    Total Restaurants: <span style={{fontWeight:'bold',fontSize:'16px',color:'#3395FF'}}>{total}</span>
  </div>
  
</div>

  );
};

export default Searchbox;
