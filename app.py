from flask import Flask, request, jsonify

app = Flask(__name__)


@app.route("/")
def home():
    return "Where To Meet API Server"


if __name__ == "__main__":
    app.run(debug=True)
