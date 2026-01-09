import React, { useState } from 'react';

interface Flashcard {
  id: number;
  front: string;
  back: string;
}

interface FlashcardComponentProps {
  content: string;
}

export default function FlashcardComponent({ content }: FlashcardComponentProps) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Parse flashcards from the content
  const parseFlashcards = (text: string): Flashcard[] => {
    const cards: Flashcard[] = [];
    const flashcardBlocks = text.split('FLASHCARD').slice(1);
    
    flashcardBlocks.forEach((block, index) => {
      const frontMatch = block.match(/FRONT:\s*(.+?)(?=BACK:|$)/s);
      const backMatch = block.match(/BACK:\s*(.+?)(?=FLASHCARD|$)/s);
      
      if (frontMatch && backMatch) {
        cards.push({
          id: index + 1,
          front: frontMatch[1].trim(),
          back: backMatch[1].trim()
        });
      }
    });
    
    return cards;
  };

  const flashcards = parseFlashcards(content);

  if (flashcards.length === 0) {
    return null;
  }

  const currentCard = flashcards[currentCardIndex];

  const nextCard = () => {
    setCurrentCardIndex((prev) => (prev + 1) % flashcards.length);
    setIsFlipped(false);
  };

  const prevCard = () => {
    setCurrentCardIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
    setIsFlipped(false);
  };

  const flipCard = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div style={{ 
      maxWidth: '600px', 
      margin: '20px auto',
      padding: '20px',
      backgroundColor: '#f8fafc',
      borderRadius: '16px',
      border: '1px solid #e2e8f0'
    }}>
      {/* Header */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '20px' 
      }}>
        <h3 style={{ 
          fontSize: '18px', 
          fontWeight: '600', 
          color: '#1e293b',
          margin: '0 0 8px 0'
        }}>
          📚 Flashcards
        </h3>
        <p style={{ 
          fontSize: '14px', 
          color: '#64748b',
          margin: 0
        }}>
          Card {currentCardIndex + 1} of {flashcards.length}
        </p>
      </div>

      {/* Flashcard */}
      <div style={{ 
        perspective: '1000px',
        marginBottom: '20px'
      }}>
        <div
          onClick={flipCard}
          style={{
            width: '100%',
            height: '300px',
            position: 'relative',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.6s',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            cursor: 'pointer'
          }}
        >
          {/* Front of card */}
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            backgroundColor: 'white',
            borderRadius: '12px',
            border: '2px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '18px', 
                fontWeight: '500',
                lineHeight: '1.5',
                marginBottom: '16px'
              }}>
                {currentCard.front}
              </div>
              <div style={{ 
                fontSize: '12px', 
                opacity: 0.8,
                fontStyle: 'italic'
              }}>
                Click to reveal answer
              </div>
            </div>
          </div>

          {/* Back of card */}
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backfaceVisibility: 'hidden',
            backgroundColor: 'white',
            borderRadius: '12px',
            border: '2px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            color: 'white'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                fontSize: '16px', 
                lineHeight: '1.5',
                marginBottom: '16px'
              }}>
                {currentCard.back}
              </div>
              <div style={{ 
                fontSize: '12px', 
                opacity: 0.8,
                fontStyle: 'italic'
              }}>
                Click to see question
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        gap: '12px'
      }}>
        <button
          onClick={prevCard}
          disabled={flashcards.length <= 1}
          style={{
            padding: '8px 16px',
            backgroundColor: flashcards.length <= 1 ? '#e2e8f0' : '#3b82f6',
            color: flashcards.length <= 1 ? '#94a3b8' : 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: flashcards.length <= 1 ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => {
            if (flashcards.length > 1) {
              e.currentTarget.style.backgroundColor = '#2563eb';
            }
          }}
          onMouseOut={(e) => {
            if (flashcards.length > 1) {
              e.currentTarget.style.backgroundColor = '#3b82f6';
            }
          }}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Previous
        </button>

        <button
          onClick={flipCard}
          style={{
            padding: '8px 16px',
            backgroundColor: isFlipped ? '#10b981' : '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = isFlipped ? '#059669' : '#4f46e5';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = isFlipped ? '#10b981' : '#6366f1';
          }}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {isFlipped ? 'Show Question' : 'Show Answer'}
        </button>

        <button
          onClick={nextCard}
          disabled={flashcards.length <= 1}
          style={{
            padding: '8px 16px',
            backgroundColor: flashcards.length <= 1 ? '#e2e8f0' : '#3b82f6',
            color: flashcards.length <= 1 ? '#94a3b8' : 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: flashcards.length <= 1 ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => {
            if (flashcards.length > 1) {
              e.currentTarget.style.backgroundColor = '#2563eb';
            }
          }}
          onMouseOut={(e) => {
            if (flashcards.length > 1) {
              e.currentTarget.style.backgroundColor = '#3b82f6';
            }
          }}
        >
          Next
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Progress indicator */}
      <div style={{ 
        marginTop: '16px',
        display: 'flex',
        gap: '4px',
        justifyContent: 'center'
      }}>
        {flashcards.map((_, index) => (
          <div
            key={index}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: index === currentCardIndex ? '#3b82f6' : '#e2e8f0',
              transition: 'background-color 0.2s'
            }}
          />
        ))}
      </div>
    </div>
  );
}