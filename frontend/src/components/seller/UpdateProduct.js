import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./UpdateProduct.css"; // Ensure the CSS file exists

const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    id: 0,
    name: "",
    description: "",
    price: 0,
    stock: 0,
    imagePath: null,
    productCategoryId: 0,
    isVisible: true, // ✅ Default to visible
  });

  const [categories, setCategories] = useState([]);
  const [previewImage, setPreviewImage] = useState("");

  useEffect(() => {
    const fetchProductAndCategories = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/Product/${id}`),
          axios.get("http://localhost:5000/api/ProductCategory"),
        ]);

        const data = productRes.data.object; // ✅ Extract product from "object"
        if (!data) throw new Error("Product not found");

        setProduct({
          id: data.id,
          name: data.name,
          description: data.description,
          price: data.price,
          stock: data.stock,
          imagePath: null,
          productCategoryId: data.productCategory?.id || 0,
          isVisible: data.isVisible, // ✅ Set initial visibility
        });

        setPreviewImage(data.imagePath ? `http://localhost:5000/${data.imagePath}` : "/placeholder-image.jpg");
        setCategories(categoryRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchProductAndCategories();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleVisibilityChange = () => {
    setProduct((prev) => ({ ...prev, isVisible: !prev.isVisible })); // ✅ Toggle visibility
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProduct((prev) => ({ ...prev, imagePath: file }));
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("authToken");
    if (!token) {
      alert("Unauthorized: No authentication token found!");
      return;
    }

    try {
      const formData = new FormData();
      Object.entries(product).forEach(([key, value]) => {
        if (value !== null) formData.append(key, value);
      });

      await axios.put("http://localhost:5000/api/Product", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Product updated successfully!");
      navigate("/seller/manage-products");
    } catch (error) {
      console.error("Error updating product:", error);
      alert(`Error: ${error.response?.status} - ${error.response?.statusText}`);
    }
  };

  return (
    <div className="update-product-container">
      <h2>Update Product</h2>
      <form onSubmit={handleSubmit} className="update-product-form">
      <label>Product Image:</label>
        {previewImage && <img src={previewImage} alt="Product Preview" className="preview-image" />}
        <input type="file" accept="image/*" onChange={handleImageChange} />
        <label>Product Name:</label>
        <input type="text" name="name" value={product.name} onChange={handleChange} required />

        <label>Description:</label>
        <textarea name="description" value={product.description} onChange={handleChange} required />

        <label>Price:</label>
        <input type="number" name="price" value={product.price} onChange={handleChange} required />

        <label>Stock:</label>
        <input type="number" name="stock" value={product.stock} onChange={handleChange} required />

        

        <label>Category:</label>
        <select name="productCategoryId" value={product.productCategoryId} onChange={handleChange} required>
          <option value="0">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {/* ✅ New Visibility Toggle (Slider) */}
        <div className="visibility-toggle">
          <span>Hidden</span>
          <label className="switch">
            <input type="checkbox" checked={product.isVisible} onChange={handleVisibilityChange} />
            <span className="slider"></span>
          </label>
          <span>Visible</span>
        </div>

        <button type="submit" className="update-btn">Update Product</button>
      </form>
    </div>
  );
};

export default UpdateProduct;
