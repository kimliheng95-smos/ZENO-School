<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryBook extends Model
{
    protected $table = 'library_books';

    protected $fillable = [
        'isbn',
        'title',
        'title_kh',
        'author',
        'publisher',
        'category',
        'publication_year',
        'total_copies',
        'available_copies',
        'shelf_location',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'publication_year' => 'integer',
            'total_copies' => 'integer',
            'available_copies' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    // Book has many Library Loans
    public function loans(): HasMany
    {
        return $this->hasMany(LibraryLoan::class, 'book_id');
    }
}
