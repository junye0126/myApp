const API = 'https://www.thecocktaildb.com/api/json/v1/1/search.php?s=';
const DETAIL_API = 'https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=';

// v1.2 추가: 즐겨찾기 목록 (새로고침해도 유지되게 localStorage에 저장)
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let inFavView = false; // 지금 즐겨찾기 화면을 보고 있는지

// v1.2 추가: 카드 하나를 만드는 함수 (검색 결과와 즐겨찾기 목록에서 같이 씀)
function makeCard(drink) {
  const card = $('<div class="card"></div>');
  card.attr('data-id', drink.idDrink);
  const isFav = favorites.some(function (f) { return f.idDrink === drink.idDrink; });
  card.append('<button class="heart">' + (isFav ? '❤️' : '🤍') + '</button>');
  card.append('<img src="' + drink.strDrinkThumb + '" alt="' + drink.strDrink + '">');
  card.append('<h3>' + drink.strDrink + '</h3>');
  card.append('<p>' + drink.strCategory + '</p>');
  return card;
}

$('#searchBtn').on('click', async function () {
  const keyword = $('#searchInput').val().trim();
  inFavView = false; // v1.2 추가 : 검색하면 즐겨찾기 화면은 사라짐

  // 아무것도 입력하지 않았다면? -> 검색어를 입력해주세요 출력
  if (keyword === '') {
    $('#result').text('검색어를 입력해주세요.');
    return;
  }

  // 로딩
  $('#result').text('칵테일로딩중');

  try {
    const res = await fetch(API + keyword);
    const data = await res.json();

    // 검색 결과가 없다면? -> (API는 결과가 없으면 null)
    if (data.drinks === null) {
      $('#result').text('검색 결과가 없습니다.');
      return;
    }

    // 카드 만들어서 화면에 붙이기
    $('#result').empty();
    data.drinks.forEach(function (drink) {
      $('#result').append(makeCard(drink)); // v1.2 수정: 카드 만드는 부분을 함수(makeCard)로 옮김
    });
  } catch (err) {
    // 요청 실패
    $('#result').text('불러오기에 실패했습니다.');
  }
});

// v1.2 추가: 하트 버튼 -> 즐겨찾기 담기/빼기
$('#result').on('click', '.heart', function (e) {
  e.stopPropagation(); // 하트를 눌렀을 때 상세 팝업이 같이 뜨지 않게 막기
  const card = $(this).closest('.card');
  const id = card.attr('data-id');
  const index = favorites.findIndex(function (f) { return f.idDrink === id; });

  if (index === -1) {
    // 즐겨찾기에 없으면 담기
    favorites.push({
      idDrink: id,
      strDrink: card.find('h3').text(),
      strDrinkThumb: card.find('img').attr('src'),
      strCategory: card.find('p').text()
    });
    $(this).text('❤️');
  } else {
    // 이미 있으면 빼기
    favorites.splice(index, 1);
    $(this).text('🤍');
  }

  localStorage.setItem('favorites', JSON.stringify(favorites));

  // 즐겨찾기 화면에서 뺐으면 목록을 다시 그림
  if (inFavView) {
    showFavorites();
  }
});

// v1.2 추가 코드: 즐겨찾기 모아보기
function showFavorites() {
  inFavView = true;
  if (favorites.length === 0) {
    $('#result').text('즐겨찾기한 칵테일이 없습니다.');
    return;
  }
  $('#result').empty();
  favorites.forEach(function (drink) {
    $('#result').append(makeCard(drink));
  });
}
$('#favBtn').on('click', showFavorites);

// v1.1 추가 코드 : 카드를 누르면 상세 정보 팝업
$('#result').on('click', '.card', async function () {
  const id = $(this).data('id');
  $('#modalBody').text('칵테일로딩중');
  $('#modal').fadeIn();

  try {
    const res = await fetch(DETAIL_API + id);
    const data = await res.json();
    const d = data.drinks[0];

    // 재료는 strIngredient1~15로 따로 와서 비어있지 않은 것만 모음
    let ingredients = '';
    for (let i = 1; i <= 15; i++) {
      const name = d['strIngredient' + i];
      const measure = d['strMeasure' + i];
      if (name) {
        ingredients += '<li>' + name + (measure ? ' - ' + measure : '') + '</li>';
      }
    }

    $('#modalBody').html(
      '<h2>' + d.strDrink + '</h2>' +
      '<img src="' + d.strDrinkThumb + '" width="200">' +
      '<h4>재료</h4><ul>' + ingredients + '</ul>' +
      '<h4>만드는 법</h4><p>' + d.strInstructions + '</p>'
    );
  } catch (err) {
    $('#modalBody').text('불러오기에 실패했습니다.');
  }
});

// v1.1 추가 : 닫기 버튼이나 바깥 어두운 곳을 누르면 팝업 닫기
$('#closeBtn, #modal').on('click', function (e) {
  if (e.target === this) {
    $('#modal').fadeOut();
  }
});

// v1.3 추가: 처음 화면에 보여줄 유명한 칵테일 10개
const popularNames = ['Margarita', 'Mojito', 'Old Fashioned', 'Negroni', 'Daiquiri', 'Cosmopolitan', 'Moscow Mule', 'Whiskey Sour', 'Manhattan', 'Gin Tonic'];

async function showPopular() {
  $('#result').text('칵테일로딩중');

  try {
    // 10개를 동시에 요청 (이름이 정확히 같은 결과를 우선으로 고름)
    const list = await Promise.all(popularNames.map(async function (name) {
      const res = await fetch(API + name);
      const data = await res.json();
      return data.drinks.find(function (d) {
        return d.strDrink.toLowerCase() === name.toLowerCase();
      }) || data.drinks[0];
    }));

    $('#result').empty();
    list.forEach(function (drink) {
      $('#result').append(makeCard(drink));
    });
  } catch (err) {
    $('#result').text('불러오기에 실패했습니다.');
  }
}
showPopular(); // 사이트를 켜면 바로 실행