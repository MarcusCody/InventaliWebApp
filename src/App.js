import { BrowserRouter as Router } from "react-router-dom";
import "./App.css";
import IndexRouter from "./router/IndexRouter";
import { Provider } from "react-redux";
import store from "./redux/store";
function App() {
  return (
    <Provider store={store}>
      <Router>
        <IndexRouter></IndexRouter>
      </Router>
    </Provider>
  );
}

export default App;
