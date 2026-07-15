import { useState } from 'react';
import { useTables } from './TableContext';
import BackButton from './BackButton';
import { pageStyle, containerStyle, cardStyle, titleStyle, buttonStyle, inputStyle, colors } from './theme';

function MenuPage() {
  const { menuItems, addMenuItem, removeMenuItem } = useTables();
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('');

  function handleAdd() {
    if (newItemName === '' || newItemPrice === '' || newItemCategory === '') return;
    addMenuItem(newItemName, Number(newItemPrice), newItemCategory);
    setNewItemName('');
    setNewItemPrice('');
    setNewItemCategory('');
  }

  const categories = [...new Set(menuItems.map((item) => item.category))];

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <BackButton />
        <h1 style={{ ...titleStyle, textAlign: 'center' }}>📋 Menu Management</h1>

        {categories.map((category) => (
          <div key={category} style={{ ...cardStyle, marginBottom: '15px' }}>
            <h3 style={{ color: colors.primaryDark }}>{category}</h3>
            {menuItems.filter((item) => item.category === category).map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f5eadd' }}>
                <span>{item.name} — ₹{item.price}</span>
                <button onClick={() => removeMenuItem(item.id)} style={buttonStyle(colors.danger)}>Remove</button>
              </div>
            ))}
          </div>
        ))}

        <div style={cardStyle}>
          <h3 style={titleStyle}>Add New Item</h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input type="text" placeholder="Item name" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} style={inputStyle} />
            <input type="number" placeholder="Price" value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} style={inputStyle} />
            <input type="text" placeholder="Category" value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)} style={inputStyle} />
            <button onClick={handleAdd} style={buttonStyle(colors.success)}>Add Item</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuPage;