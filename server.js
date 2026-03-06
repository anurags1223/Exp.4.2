const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(process.cwd(), 'cards.json');

app.use(express.json());

const loadCards = () => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error loading cards:', error.message);
    return [];
  }
};

const saveCards = (cards) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(cards, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error saving cards:', error.message);
    return false;
  }
};

const validateCard = (card) => {
  const errors = [];

  if (!card.name || card.name.trim().length === 0) {
    errors.push('Name is required');
  }
  if (!card.suit || !['Hearts', 'Diamonds', 'Clubs', 'Spades'].includes(card.suit)) {
    errors.push('Suit must be Hearts, Diamonds, Clubs, or Spades');
  }
  if (!card.rank || !['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].includes(card.rank)) {
    errors.push('Rank must be A, 2-10, J, Q, or K');
  }
  if (card.quantity && (isNaN(card.quantity) || card.quantity < 0)) {
    errors.push('Quantity must be a non-negative number');
  }
  if (card.condition && !['Mint', 'Near Mint', 'Excellent', 'Good', 'Fair', 'Poor'].includes(card.condition)) {
    errors.push('Condition must be Mint, Near Mint, Excellent, Good, Fair, or Poor');
  }
  if (card.year && (isNaN(card.year) || card.year < 1800 || card.year > new Date().getFullYear())) {
    errors.push('Year must be a valid year');
  }
  if (card.value && (isNaN(card.value) || card.value < 0)) {
    errors.push('Value must be a non-negative number');
  }

  return errors;
};

app.post('/api/cards', (req, res) => {
  const cards = loadCards();
  const { name, suit, rank, quantity, condition, year, value, notes } = req.body;

  const errors = validateCard({ name, suit, rank, quantity, condition, year, value });
  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  const newCard = {
    id: uuidv4(),
    name: name.trim(),
    suit,
    rank,
    quantity: quantity || 1,
    condition: condition || 'Excellent',
    year: year || new Date().getFullYear(),
    value: value || 0,
    notes: notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  cards.push(newCard);
  saveCards(cards);

  res.status(201).json({ success: true, data: newCard });
});

app.get('/api/cards', (req, res) => {
  const cards = loadCards();
  res.json({ success: true, count: cards.length, data: cards });
});

app.get('/api/cards/:id', (req, res) => {
  const cards = loadCards();
  const card = cards.find(c => c.id === req.params.id);

  if (!card) {
    return res.status(404).json({ success: false, message: 'Card not found' });
  }

  res.json({ success: true, data: card });
});

app.get('/api/cards/suit/:suit', (req, res) => {
  const cards = loadCards();
  const filteredCards = cards.filter(c => c.suit === req.params.suit);

  if (filteredCards.length === 0) {
    return res.status(404).json({ success: false, message: 'No cards found for this suit' });
  }

  res.json({ success: true, count: filteredCards.length, data: filteredCards });
});

app.get('/api/search', (req, res) => {
  const cards = loadCards();
  const { name, suit, rank, minValue, maxValue } = req.query;

  let filtered = cards;

  if (name) {
    filtered = filtered.filter(c => c.name.toLowerCase().includes(name.toLowerCase()));
  }
  if (suit) {
    filtered = filtered.filter(c => c.suit === suit);
  }
  if (rank) {
    filtered = filtered.filter(c => c.rank === rank);
  }
  if (minValue) {
    filtered = filtered.filter(c => c.value >= parseFloat(minValue));
  }
  if (maxValue) {
    filtered = filtered.filter(c => c.value <= parseFloat(maxValue));
  }

  res.json({ success: true, count: filtered.length, data: filtered });
});

app.put('/api/cards/:id', (req, res) => {
  const cards = loadCards();
  const cardIndex = cards.findIndex(c => c.id === req.params.id);

  if (cardIndex === -1) {
    return res.status(404).json({ success: false, message: 'Card not found' });
  }

  const { name, suit, rank, quantity, condition, year, value, notes } = req.body;
  const updatedCard = cards[cardIndex];

  if (name !== undefined) updatedCard.name = name.trim();
  if (suit !== undefined) updatedCard.suit = suit;
  if (rank !== undefined) updatedCard.rank = rank;
  if (quantity !== undefined) updatedCard.quantity = quantity;
  if (condition !== undefined) updatedCard.condition = condition;
  if (year !== undefined) updatedCard.year = year;
  if (value !== undefined) updatedCard.value = value;
  if (notes !== undefined) updatedCard.notes = notes;

  updatedCard.updatedAt = new Date().toISOString();

  const errors = validateCard(updatedCard);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  cards[cardIndex] = updatedCard;
  saveCards(cards);

  res.json({ success: true, data: updatedCard });
});

app.patch('/api/cards/:id', (req, res) => {
  const cards = loadCards();
  const cardIndex = cards.findIndex(c => c.id === req.params.id);

  if (cardIndex === -1) {
    return res.status(404).json({ success: false, message: 'Card not found' });
  }

  const { name, suit, rank, quantity, condition, year, value, notes } = req.body;
  const updatedCard = cards[cardIndex];

  if (name !== undefined) updatedCard.name = name.trim();
  if (suit !== undefined) updatedCard.suit = suit;
  if (rank !== undefined) updatedCard.rank = rank;
  if (quantity !== undefined) updatedCard.quantity = quantity;
  if (condition !== undefined) updatedCard.condition = condition;
  if (year !== undefined) updatedCard.year = year;
  if (value !== undefined) updatedCard.value = value;
  if (notes !== undefined) updatedCard.notes = notes;

  updatedCard.updatedAt = new Date().toISOString();

  cards[cardIndex] = updatedCard;
  saveCards(cards);

  res.json({ success: true, data: updatedCard });
});

app.delete('/api/cards/:id', (req, res) => {
  const cards = loadCards();
  const cardIndex = cards.findIndex(c => c.id === req.params.id);

  if (cardIndex === -1) {
    return res.status(404).json({ success: false, message: 'Card not found' });
  }

  const deletedCard = cards.splice(cardIndex, 1)[0];
  saveCards(cards);

  res.json({ success: true, message: 'Card deleted successfully', data: deletedCard });
});

app.get('/api/statistics', (req, res) => {
  const cards = loadCards();

  if (cards.length === 0) {
    return res.json({
      success: true,
      total: 0,
      totalValue: 0,
      averageValue: 0,
      totalQuantity: 0,
      byCondition: {},
      bySuit: {},
      byRank: {}
    });
  }

  const stats = {
    total: cards.length,
    totalValue: cards.reduce((sum, card) => sum + (card.value || 0), 0),
    averageValue: cards.reduce((sum, card) => sum + (card.value || 0), 0) / cards.length,
    totalQuantity: cards.reduce((sum, card) => sum + (card.quantity || 1), 0),
    byCondition: {},
    bySuit: {},
    byRank: {}
  };

  cards.forEach(card => {
    stats.byCondition[card.condition] = (stats.byCondition[card.condition] || 0) + 1;
    stats.bySuit[card.suit] = (stats.bySuit[card.suit] || 0) + 1;
    stats.byRank[card.rank] = (stats.byRank[card.rank] || 0) + 1;
  });

  res.json({ success: true, ...stats });
});

app.post('/api/cards/bulk/import', (req, res) => {
  const { cards: newCards } = req.body;

  if (!Array.isArray(newCards)) {
    return res.status(400).json({ success: false, message: 'Cards must be an array' });
  }

  const cards = loadCards();
  const addedCards = [];
  const errors = [];

  newCards.forEach((card, index) => {
    const validationErrors = validateCard(card);
    if (validationErrors.length > 0) {
      errors.push({ index, errors: validationErrors });
    } else {
      const newCard = {
        id: uuidv4(),
        name: card.name.trim(),
        suit: card.suit,
        rank: card.rank,
        quantity: card.quantity || 1,
        condition: card.condition || 'Excellent',
        year: card.year || new Date().getFullYear(),
        value: card.value || 0,
        notes: card.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      cards.push(newCard);
      addedCards.push(newCard);
    }
  });

  saveCards(cards);

  res.status(errors.length > 0 ? 207 : 201).json({
    success: errors.length === 0,
    addedCount: addedCards.length,
    errorCount: errors.length,
    addedCards,
    errors: errors.length > 0 ? errors : undefined
  });
});

app.delete('/api/cards', (req, res) => {
  saveCards([]);
  res.json({ success: true, message: 'All cards deleted successfully' });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`\n✓ Card Collection API running on http://localhost:${PORT}`);
  console.log(`✓ Data file: ${DATA_FILE}`);
  console.log(`✓ Loaded cards: ${loadCards().length}\n`);
});

module.exports = app;
