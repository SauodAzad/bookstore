package main

import (
  "context"
  "encoding/json"
  "log"
  "net/http"
  "os"
  "time"
  "github.com/gorilla/mux"
  "go.mongodb.org/mongo-driver/bson"
  "go.mongodb.org/mongo-driver/bson/primitive"
  "go.mongodb.org/mongo-driver/mongo"
  "go.mongodb.org/mongo-driver/mongo/options"
)

type Book struct {
  ID primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
  Title string `json:"title" bson:"title"`
  Author string `json:"author" bson:"author"`
  Price float64 `json:"price" bson:"price"`
  Available bool `json:"available" bson:"available"`
}

var client *mongo.Client
var collection *mongo.Collection

func getBooks(w http.ResponseWriter, r *http.Request) {
  ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
  defer cancel()
  cur, err := collection.Find(ctx, bson.M{})
  if err != nil { http.Error(w,"failed",500); return }
  var results []Book
  if err := cur.All(ctx, &results); err != nil { http.Error(w,"failed",500); return }
  json.NewEncoder(w).Encode(results)
}

func addBook(w http.ResponseWriter, r *http.Request) {
  var book Book
  if err := json.NewDecoder(r.Body).Decode(&book); err != nil { http.Error(w,"bad request",400); return }
  ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
  defer cancel()
  res, err := collection.InsertOne(ctx, book)
  if err != nil { http.Error(w,"failed",500); return }
  book.ID = res.InsertedID.(primitive.ObjectID)
  w.WriteHeader(201)
  json.NewEncoder(w).Encode(book)
}

func updateBook(w http.ResponseWriter, r *http.Request) {
  id := mux.Vars(r)["id"]
  objID, err := primitive.ObjectIDFromHex(id)
  if err != nil { http.Error(w,"bad id",400); return }
  var book Book
  if err := json.NewDecoder(r.Body).Decode(&book); err != nil { http.Error(w,"bad request",400); return }
  ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
  defer cancel()
  _, err = collection.UpdateOne(ctx, bson.M{"_id": objID}, bson.M{"$set": bson.M{"title":book.Title,"author":book.Author,"price":book.Price,"available":book.Available}})
  if err != nil { http.Error(w,"failed",500); return }
  book.ID = objID
  json.NewEncoder(w).Encode(book)
}

func deleteBook(w http.ResponseWriter, r *http.Request) {
  id := mux.Vars(r)["id"]
  objID, err := primitive.ObjectIDFromHex(id)
  if err != nil { http.Error(w,"bad id",400); return }
  ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
  defer cancel()
  _, err = collection.DeleteOne(ctx, bson.M{"_id": objID})
  if err != nil { http.Error(w,"failed",500); return }
  w.WriteHeader(204)
}

func main() {
  ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
  defer cancel()
  mongoURI := os.Getenv("MONGO_URI")
  if mongoURI == "" { mongoURI = "mongodb://mongo:27017" }
  var err error
  client, err = mongo.Connect(ctx, options.Client().ApplyURI(mongoURI))
  if err != nil { log.Fatal(err) }
  collection = client.Database("bookstore").Collection("books")
  r := mux.NewRouter()
  r.HandleFunc("/books", getBooks).Methods("GET")
  r.HandleFunc("/books", addBook).Methods("POST")
  r.HandleFunc("/books/{id}", updateBook).Methods("PUT")
  r.HandleFunc("/books/{id}", deleteBook).Methods("DELETE")
  port := os.Getenv("PORT")
  if port == "" { port = "3002" }
  log.Println("Catalog service running on", port)
  http.ListenAndServe(":" + port, r)
}
