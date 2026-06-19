<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'slug',
        'description',
        'price',
        'stock',
        'status',
        'category_id',
    ];

    //relationship with category
    public function category(){
        return $this->belongsTo(Category::class);
    }

    //relationship with product image
    public function productImages(){
        return $this->hasMany(ProductImage::class);
    }

}
